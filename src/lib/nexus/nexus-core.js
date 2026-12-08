/* NexusCore — pure economic-nexus threshold logic.
 * Ported from NexusCheck; shared by UI and tests.
 * No DOM, no I/O.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.NexusCore = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var APPROACH_RATIO = 0.8;

  function isUsableNumber(v) {
    return typeof v === 'number' && Number.isFinite(v) && v > 0;
  }

  function hasSalesThreshold(entry) {
    return isUsableNumber(entry.salesThreshold);
  }

  function transactionThresholdOf(entry) {
    return isUsableNumber(entry.transactionThreshold) ? entry.transactionThreshold : null;
  }

  // Unknown ("VERIFY") combinations default to "or": cautious choice.
  function combinationOf(entry) {
    return entry.thresholdCombination === 'and' ? 'and' : 'or';
  }

  function evaluateState(entry, sales, transactions) {
    sales = Math.max(0, Number(sales) || 0);
    transactions = Math.max(0, Number(transactions) || 0);

    var combination = combinationOf(entry);
    var txTh = transactionThresholdOf(entry);
    var pctSales = hasSalesThreshold(entry) ? sales / entry.salesThreshold : null;
    var pctTx = txTh !== null ? transactions / txTh : null;

    if (!hasSalesThreshold(entry)) {
      return {
        status: 'no-data',
        pctSales: null,
        pctTx: pctTx,
        estMonths: null,
        combination: combination,
        unverified: entry.status === 'VERIFY',
      };
    }

    var th = entry.salesThreshold;
    var nexus, approaching;

    if (txTh !== null && combination === 'and') {
      nexus = sales >= th && transactions >= txTh;
      approaching = !nexus && sales >= APPROACH_RATIO * th && transactions >= APPROACH_RATIO * txTh;
    } else if (txTh !== null) {
      nexus = sales >= th || transactions >= txTh;
      approaching = !nexus && (sales >= APPROACH_RATIO * th || transactions >= APPROACH_RATIO * txTh);
    } else {
      nexus = sales >= th;
      approaching = !nexus && sales >= APPROACH_RATIO * th;
    }

    var mDollar = sales > 0 && sales < th ? (12 * (th - sales)) / sales : null;
    var mTx = txTh !== null && transactions > 0 && transactions < txTh
      ? (12 * (txTh - transactions)) / transactions
      : null;
    var estMonths = null;
    if (!nexus && (mDollar !== null || mTx !== null)) {
      if (mDollar !== null && mTx !== null) {
        estMonths = combination === 'and' ? Math.max(mDollar, mTx) : Math.min(mDollar, mTx);
      } else {
        estMonths = mDollar !== null ? mDollar : mTx;
      }
    }

    return {
      status: nexus ? 'nexus' : (approaching ? 'approaching' : 'below'),
      pctSales: pctSales,
      pctTx: pctTx,
      estMonths: estMonths,
      combination: combination,
      unverified: entry.status === 'VERIFY',
    };
  }

  function formatMoney(n) {
    return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  function formatInt(n) {
    return Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  function monthsLabel(months) {
    if (months === null || months === undefined || !Number.isFinite(months)) return null;
    if (months < 1) return 'under 1 month';
    if (months > 36) return '36+ months';
    return Math.ceil(months) + (Math.ceil(months) === 1 ? ' month' : ' months');
  }

  return {
    APPROACH_RATIO: APPROACH_RATIO,
    evaluateState: evaluateState,
    combinationOf: combinationOf,
    transactionThresholdOf: transactionThresholdOf,
    formatMoney: formatMoney,
    formatInt: formatInt,
    monthsLabel: monthsLabel,
  };
});
