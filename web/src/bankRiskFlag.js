// Simulation-only bank risk flag. The payload is intentionally minimal and never dispatched.
(function () {
  const P = (globalThis.Pukar = globalThis.Pukar || {});
  const RISK_TYPE = 'Suspected Digital Arrest Coercion — Watch for Sudden FD Break / High-Value RTGS';

  function buildBankRiskFlag(profile, timestamp) {
    const source = profile || {};
    return {
      seniorName: String(source.seniorName || source.name || ''),
      phoneNumber: String(source.phoneNumber || source.seniorPhone || ''),
      timestamp: String(timestamp || ''),
      riskType: RISK_TYPE
    };
  }

  function isEscalationEffect(effect, session) {
    return !!(effect && session && !session.practice && effect.type === 'alert' &&
      effect.key === 'alert_scam');   // confirmed coercion only; a failed code word alerts the family but sends no bank flag (decided 11 Dec 2026, D-4)
  }

  P.bankRiskFlag = { RISK_TYPE, buildBankRiskFlag, isEscalationEffect };
  if (typeof module !== 'undefined') module.exports = P.bankRiskFlag;
})();
