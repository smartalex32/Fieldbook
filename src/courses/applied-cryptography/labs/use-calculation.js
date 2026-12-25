import { useEffect, useState } from 'react';

/** Runs an asynchronous browser calculation once per `run`. Change `run` to calculate again. */
export function useCalculation(calculate, run = 0) {
  const [state, setState] = useState(null);
  useEffect(() => {
    let current = true;
    calculate().then(
      value => { if (current) setState({ run, value }); },
      () => { if (current) setState({ run, failed: true }); },
    );
    return () => { current = false; };
  }, [calculate, run]);
  return state?.run === run ? state : { pending: true };
}

export const cryptoUnavailable = 'This browser could not do the calculation. Open Fieldbook over HTTPS or on localhost, then try again.';
