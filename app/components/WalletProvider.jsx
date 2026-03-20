'use client';

import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const WalletContext = createContext({
  address: null, shortAddress: null, chainId: null, isMantle: false,
  isConnecting: false, connect: () => {}, disconnect: () => {}, switchToMantle: () => {},
});

export function useWallet() {
  return useContext(WalletContext);
}

export default function WalletProvider({ children }) {
  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const connect = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('Please install MetaMask to connect your wallet.');
      return;
    }
    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts?.[0]) {
        setAddress(accounts[0]);
        const chain = await window.ethereum.request({ method: 'eth_chainId' });
        setChainId(chain);
      }
    } catch (err) {
      console.error('Connect error:', err);
    }
    setIsConnecting(false);
  }, []);

  const disconnect = useCallback(() => { setAddress(null); setChainId(null); }, []);

  const switchToMantle = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) return;
    try {
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x1388' }] });
      setChainId('0x1388');
    } catch (err) {
      if (err.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{ chainId: '0x1388', chainName: 'Mantle', rpcUrls: ['https://rpc.mantle.xyz'], blockExplorerUrls: ['https://mantlescan.xyz'], nativeCurrency: { name: 'MNT', symbol: 'MNT', decimals: 18 } }],
          });
          setChainId('0x1388');
        } catch (e) { console.error(e); }
      }
    }
  }, []);

  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : null;
  const isMantle = chainId === '0x1388' || chainId === '0x138b';

  useEffect(() => {
    if (typeof window === 'undefined' || !window.ethereum) return;
    const onAcc = (a) => setAddress(a[0] || null);
    const onChain = (c) => setChainId(c);
    window.ethereum.on('accountsChanged', onAcc);
    window.ethereum.on('chainChanged', onChain);
    window.ethereum.request({ method: 'eth_accounts' }).then((a) => {
      if (a?.[0]) { setAddress(a[0]); window.ethereum.request({ method: 'eth_chainId' }).then(setChainId); }
    }).catch(() => {});
    return () => { window.ethereum.removeListener('accountsChanged', onAcc); window.ethereum.removeListener('chainChanged', onChain); };
  }, []);

  return (
    <WalletContext.Provider value={{ address, shortAddress, chainId, isMantle, isConnecting, connect, disconnect, switchToMantle }}>
      {children}
    </WalletContext.Provider>
  );
}
