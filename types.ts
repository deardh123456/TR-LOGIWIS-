export interface Inputs {
  x1: number; // Device Length (m)
  x2: number; // Cargo Length (m)
  x3: number; // Gap (m)
  vh: number; // Velocity (m/min)
  ay: number; // Acceleration (m/s^2)
  eta: number; // Efficiency (0-1)
  
  // Delays
  tSwitch: number; // Action switch time (s)
  tComm: number; // Communication response time (s)
  tLeave: number; // Leave delay (s)
}

export interface CalculationResult {
  // Intermediate
  S: number; // Total Distance (m)
  v_ms: number; // Velocity (m/s)
  t_transport: number; // Transport time (s) - t(x1)
  t_ad: number; // Total Action Delay (s) - tad
  
  // Final
  tm1: number; // Cycle time (s)
  n: number; // Throughput (pallets/hour)
  
  // Diagnostics
  accelTime: number;
  constTime: number;
  isReachingMaxSpeed: boolean;
}

export enum SimulationStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}