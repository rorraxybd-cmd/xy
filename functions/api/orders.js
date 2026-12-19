export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };

  try {
    const { request, env } = context;
    const data = await request.json();

    const {
      master_order_id,
      customer_id,
      customer_name,
      customer_phone,
      shipping_address,
      customer_country,
      payment_method,
      payment_status,
      transaction_id,
      currency,
      order_status,
      items,
      affiliate_ref,
      platform,
      has_affiliate
    } = data;

    if (!master_order_id || !customer_name || !customer_phone || !shipping_address || !items || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ success: false, error: "Missing required retail order fields or items" }), {
        status: 400, headers: corsHeaders
      });
    }

    const db = env.retail || env.DB;
    if (!db) {
      return new Response(JSON.stringify({ success: false, error: "Database binding not found" }), {
        status: 500, headers: corsHeaders
      });
    }

    // ডাটাবেসে প্রয়োজনীয় কলামগুলো না থাকলে অটোমেটিক তৈরি করে নেওয়া
    const requiredColumns = [
      "custom_note TEXT",
      "commission_rate REAL DEFAULT 0",
      "platform TEXT DEFAULT 'retail'",
      "customer_id TEXT",
      "seller_net_amount REAL DEFAULT 0"
    ];
    for (const col of requiredColumns) {
      try {
        await db.prepare(`ALTER TABLE retail_orders ADD COLUMN ${col}`).run();
      } catch (_) {}
    }

    const BDT_RATE = parseFloat(env.BDT_RATE || "120");
    // কমিশন রেট কনফিগারেশন (Retail: মোট ২৫% কমিশন ফিক্সড -> অ্যাফিলিয়েট ১৫% + প্ল্যাটফর্ম ১০%, সেলার ৭৫%)
    const DEFAULT_TOTAL_COMMISSION_RATE = 25;
    const DEFAULT_AFFILIATE_FEE_RATE = 15;

    // প্রতিটি আইটেমের আসল প্রাইস ও সেলার আইডি ডাটাবেস থেকে যাচাই করে নেওয়া
    const verifiedItems = [];
    for (const item of items) {
      const cleanProdId = String(item.product_id || item.productId || item.id || '').replace(/_v\d+$/, '').trim();
      const cleanSku = String(item.sku || item.product_code || '').trim().toUpperCase();

      let dbProd = null;
      try {
        if (cleanProdId || cleanSku) {
          dbProd = await db.prepare(
            "SELECT * FROM products WHERE CAST(id AS TEXT) = ? OR product_code = ? OR UPPER(TRIM(sku)) = ? LIMIT 1"
          ).bind(cleanProdId, cleanProdId, cleanSku).first();
        }
      } catch (_) {}

      const qty = Math.max(1, parseInt(item.qty || 1, 10) || 1);

      // ইউনিট প্রাইস নির্ণয় (ডাটাবেস প্রাইস অগ্রাধিকার পাবে, আর BDT-only প্রোডাক্ট হলে USD-তে সঠিক কনভার্সন হবে)
      let clientUnitUsd = parseFloat((item.price_usd ?? item.price ?? "0").toString().replace(/[^0-9.]/g, '')) || 0;
      const clientUnitBdt = parseFloat((item.price_bdt ?? "0").toString().replace(/[^0-9.]/g, '')) || 0;
      if (clientUnitUsd <= 0 && clientUnitBdt > 0) {
        clientUnitUsd = Number((clientUnitBdt / BDT_RATE).toFixed(2));
      }

      let resolvedUnitUsd = clientUnitUsd;
      if (dbProd) {
        let dbBaseUsd = parseFloat(dbProd.retail_min_price) || 0;
        const dbBaseBdt = parseFloat(dbProd.retail_min_price_bdt) || 0;
        if (dbBaseUsd <= 0 && dbBaseBdt > 0) {
          dbBaseUsd = Number((dbBaseBdt / BDT_RATE).toFixed(2));
        }
        const dbDisc = Math.max(0, Math.min(95, parseFloat(dbProd.discount_rate) || 0));
        const dbFinalUsd = dbDisc > 0 ? Number((dbBaseUsd * (1 - dbDisc / 100)).toFixed(2)) : Number(dbBaseUsd.toFixed(2));

        if (dbFinalUsd > 0) {
          resolvedUnitUsd = dbFinalUsd;
        }
      }

      const resolvedSellerId = (
        (dbProd && dbProd.seller_id) ||
        item.seller_id ||
        item.sellerId ||
        'RRX-MAIN-SELLER'
      ).toString().trim();

      const itemAffRate = dbProd && parseFloat(dbProd.affiliate_commission_rate) > 0
        ? parseFloat(dbProd.affiliate_commission_rate)
        : DEFAULT_AFFILIATE_FEE_RATE;

      const itemTotalCommRate = dbProd && parseFloat(dbProd.total_commission_rate) > 0
        ? parseFloat(dbProd.total_commission_rate)
        : DEFAULT_TOTAL_COMMISSION_RATE;

      verifiedItems.push({
        ...item,
        product_id: cleanProdId || String(dbProd?.id || ''),
        sku: cleanSku || String(dbProd?.sku || '').toUpperCase(),
        title: item.title || item.product_title || dbProd?.title || 'Retail Product',
        image: item.image || item.img || item.image_url || dbProd?.image_url || '',
        size: item.size || 'STANDARD',
        qty,
        unit_price: Number(resolvedUnitUsd.toFixed(2)),
        seller_id: resolvedSellerId,
        aff_rate: itemAffRate,
        total_comm_rate: itemTotalCommRate
      });
    }

    // প্রোডাক্টগুলো প্রকৃত সেলার অনুযায়ী গ্রুপ করা
    const sellerGroups = {};
    verifiedItems.forEach(item => {
      const sellerId = item.seller_id;
      if (!sellerGroups[sellerId]) sellerGroups[sellerId] = [];
      sellerGroups[sellerId].push(item);
    });

    // বৈধ অ্যাফিলিয়েট রেফারেল শনাক্ত করা (top-level অথবা যেকোনো item-level থেকে)
    const itemLevelAff = verifiedItems.find(
      it => it.affiliate_ref && it.affiliate_ref !== 'rorraxy-store' && it.affiliate_ref !== 'null' && it.affiliate_ref !== 'undefined'
    )?.affiliate_ref;

    const rawAffCandidate = (affiliate_ref && affiliate_ref !== 'rorraxy-store' && affiliate_ref !== 'null' && affiliate_ref !== 'undefined')
      ? affiliate_ref
      : itemLevelAff;

    const activeAffRef = rawAffCandidate ? String(rawAffCandidate).trim() : null;
    const isValidAffiliate = Boolean(activeAffRef && (has_affiliate !== false));

    const insertedSubOrders = [];
    const generatedCustomerId = customer_id || ('CUST-' + customer_phone.replace(/\D/g, '').slice(-8));

    for (const [sellerId, sellerItems] of Object.entries(sellerGroups)) {
      const subOrderId = `${master_order_id}-${sellerId.substring(0, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
      let subOrderTotal = 0;
      let subOrderAffiliateComm = 0;
      let subOrderAdminComm = 0;
      let combinedCustomNotes = [];

      // প্রতিটি প্রোডাক্টের সম্পূর্ণ হিসাব সাজানো (পেনি-লেভেল নির্ভুলতা নিশ্চিত করে)
      const formattedSellerItems = sellerItems.map(item => {
        const lineTotal = Number((item.unit_price * item.qty).toFixed(2));
        subOrderTotal = Number((subOrderTotal + lineTotal).toFixed(2));

        const appliedAffRate = isValidAffiliate ? item.aff_rate : 0;
        const appliedPlatRate = isValidAffiliate ? Math.max(0, item.total_comm_rate - item.aff_rate) : item.total_comm_rate;

        const lineAffComm = Number((lineTotal * (appliedAffRate / 100)).toFixed(4));
        const lineAdminComm = Number((lineTotal * (appliedPlatRate / 100)).toFixed(4));

        subOrderAffiliateComm = Number((subOrderAffiliateComm + lineAffComm).toFixed(4));
        subOrderAdminComm = Number((subOrderAdminComm + lineAdminComm).toFixed(4));

        const noteText = (item.custom_note || item.note || '').toString().trim();
        if (noteText) {
          combinedCustomNotes.push(sellerItems.length > 1 ? `[${item.title}]: ${noteText}` : noteText);
        }

        return {
          product_id: item.product_id,
          sku: item.sku,
          title: item.title,
          image: item.image,
          size: item.size,
          qty: item.qty,
          unit_price: item.unit_price,
          line_total: lineTotal,
          affiliate_commission: lineAffComm,
          admin_commission: lineAdminComm,
          custom_note: noteText,
          seller_id: sellerId
        };
      });

      const finalCustomNote = combinedCustomNotes.join('\n');
      const calculatedSellerNet = Number((subOrderTotal - subOrderAffiliateComm - subOrderAdminComm).toFixed(4));
      const effectiveAffRate = subOrderTotal > 0 && isValidAffiliate
        ? Number(((subOrderAffiliateComm / subOrderTotal) * 100).toFixed(2))
        : 0;

      const query = `
        INSERT INTO retail_orders (
          master_order_id, sub_order_id, seller_id, customer_id, customer_name, customer_phone,
          shipping_address, customer_country, payment_method, payment_status,
          transaction_id, total_amount, currency, affiliate_id,
          affiliate_commission, admin_commission, seller_net_amount, order_status, items,
          custom_note, commission_rate, platform
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      await db.prepare(query)
        .bind(
          master_order_id,
          subOrderId,
          sellerId,
          generatedCustomerId,
          customer_name.trim(),
          customer_phone.trim(),
          shipping_address.trim(),
          customer_country || 'Bangladesh',
          payment_method || 'Cash on Delivery',
          payment_status || (payment_method === 'Cash on Delivery' ? 'Cash on Delivery' : 'Paid'),
          transaction_id || '',
          subOrderTotal,
          currency || 'USD',
          activeAffRef || 'rorraxy-store',
          subOrderAffiliateComm,
          subOrderAdminComm,
          calculatedSellerNet,
          order_status || 'Pending',
          JSON.stringify(formattedSellerItems),
          finalCustomNote,
          effectiveAffRate,
          platform || 'retail'
        ).run();

      insertedSubOrders.push({
        sub_order_id: subOrderId,
        seller_id: sellerId,
        total_amount: subOrderTotal,
        affiliate_commission: subOrderAffiliateComm,
        admin_commission: subOrderAdminComm,
        seller_net_amount: calculatedSellerNet,
        items: formattedSellerItems
      });
    }

    // অ্যাফিলিয়েটের ব্যালেন্স আপডেট করা (যদি বৈধ অ্যাফিলিয়েট লিংক থাকে)
    if (isValidAffiliate && activeAffRef) {
      const totalAffiliateComm = Number(
        insertedSubOrders.reduce((sum, order) => sum + order.affiliate_commission, 0).toFixed(4)
      );

      if (totalAffiliateComm > 0) {
        try {
          await db.prepare(`
            UPDATE rorraxy_affiliates_master 
            SET total_earnings = COALESCE(total_earnings, 0) + ?,
                available_balance = COALESCE(available_balance, 0) + ?,
                total_referrals = COALESCE(total_referrals, 0) + 1
            WHERE LOWER(TRIM(unique_affiliate_id)) = LOWER(TRIM(?))
          `).bind(totalAffiliateComm, totalAffiliateComm, activeAffRef).run();
        } catch (affErr) {
          console.error("Affiliate balance update warning:", affErr.message);
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      message: "Retail orders successfully placed!",
      master_order_id: master_order_id,
      customer_id: generatedCustomerId,
      affiliate_ref: activeAffRef || 'rorraxy-store',
      platform_commission_rate: isValidAffiliate ? (DEFAULT_TOTAL_COMMISSION_RATE - DEFAULT_AFFILIATE_FEE_RATE) : DEFAULT_TOTAL_COMMISSION_RATE,
      affiliate_commission_rate: isValidAffiliate ? DEFAULT_AFFILIATE_FEE_RATE : 0,
      sub_orders: insertedSubOrders
    }), { status: 200, headers: corsHeaders });

  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500, headers: corsHeaders
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
