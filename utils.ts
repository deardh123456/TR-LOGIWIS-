import { Inputs, CalculationResult } from './types';

export const DEFAULT_INPUTS: Inputs = {
  x1: 3,
  x2: 1.2,
  x3: 0.2,
  vh: 18,
  ay: 0.3,
  eta: 0.85,
  tSwitch: 0,
  tComm: 0,
  tLeave: 0.5,
};

export const calculateThroughput = (inputs: Inputs): CalculationResult => {
  const { x1, x2, x3, vh, ay, eta, tSwitch, tComm, tLeave } = inputs;

  // 1. Physics Conversions
  const S = x1 + x2 + x3; // Total transport distance (m)
  const v_ms = vh / 60;   // Convert m/min to m/s

  // 2. Transport Time Calculation (t(x1))
  // Logic based on spreadsheet: "Assume accelerating once during transport"
  // Model: Start 0 -> Accel to v_ms -> Constant speed to end.
  
  let t_transport = 0;
  let accelTime = 0;
  let constTime = 0;
  let isReachingMaxSpeed = true;

  if (ay <= 0) {
    // Edge case: Instant acceleration (impossible physics, but fallback)
    t_transport = v_ms > 0 ? S / v_ms : 0;
  } else {
    const timeToReachMaxV = v_ms / ay;
    const distToReachMaxV = 0.5 * ay * Math.pow(timeToReachMaxV, 2);

    if (S > distToReachMaxV) {
      // Reaches max speed
      accelTime = timeToReachMaxV;
      const remainingDist = S - distToReachMaxV;
      constTime = remainingDist / v_ms;
      t_transport = accelTime + constTime;
    } else {
      // Never reaches max speed (Triangle profile)
      isReachingMaxSpeed = false;
      // S = 0.5 * a * t^2  => t = sqrt(2S/a)
      t_transport = Math.sqrt((2 * S) / ay);
      accelTime = t_transport;
      constTime = 0;
    }
  }

  // 3. Delay Calculation (tad)
  const t_ad = tSwitch + tComm + tLeave;

  // 4. Cycle Time (tm1)
  const tm1 = t_transport + t_ad;

  // 5. Throughput (n)
  // Formula: n = 3600 * efficiency / tm1
  const n = tm1 > 0 ? (3600 * eta) / tm1 : 0;

  return {
    S,
    v_ms,
    t_transport,
    t_ad,
    tm1,
    n,
    accelTime,
    constTime,
    isReachingMaxSpeed
  };
};