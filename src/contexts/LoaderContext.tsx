// App-wide full-screen loader. Pages call showLoader() before a slow step and hideLoader() in both
// its .then and its .catch.
import React, { createContext, useContext, useState } from 'react';
import Loader from '../components/loader/Loader';

type LoaderValue = { showLoader: () => void; hideLoader: () => void };

export const LoaderContext = createContext<LoaderValue>({ showLoader: () => {}, hideLoader: () => {} });

export function LoaderContextProvider({ children }: { children: React.ReactNode }) {
  // A counter, so two overlapping steps don't hide the loader too early.
  const [count, setCount] = useState(0);
  const showLoader = () => setCount((value) => value + 1);
  const hideLoader = () => setCount((value) => (value > 0 ? value - 1 : 0));

  return (
    <LoaderContext.Provider value={{ showLoader, hideLoader }}>
      {children}
      <Loader visible={count > 0} />
    </LoaderContext.Provider>
  );
}

export const useLoader = (): LoaderValue => useContext(LoaderContext);
