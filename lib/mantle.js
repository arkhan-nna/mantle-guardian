import { ethers } from 'ethers';

const RPC_URL = 'https://rpc.mantle.xyz';
const EXPLORER_API = 'https://api.routescan.io/v2/network/mainnet/evm/5000/etherscan/api';

export function getProvider() {
  return new ethers.JsonRpcProvider(RPC_URL);
}

export async function getBalance(address) {
  const provider = getProvider();
  const balance = await provider.getBalance(address);
  return ethers.formatEther(balance);
}

export async function getTransactionReceipt(txHash) {
  const provider = getProvider();
  return await provider.getTransactionReceipt(txHash);
}

export async function getTransaction(txHash) {
  const provider = getProvider();
  return await provider.getTransaction(txHash);
}

export async function getBlock(blockNumber) {
  const provider = getProvider();
  return await provider.getBlock(blockNumber);
}

export async function fetchExplorerAPI(params) {
  const query = new URLSearchParams({ ...params, apikey: 'free' }).toString();
  const res = await fetch(`${EXPLORER_API}?${query}`);
  return await res.json();
}

export async function getRecentTransactions(address, count = 20) {
  const data = await fetchExplorerAPI({
    module: 'account',
    action: 'txlist',
    address,
    startblock: 0,
    endblock: 99999999,
    page: 1,
    offset: count,
    sort: 'desc',
  });
  return data.result || [];
}

export async function getTokenTransfers(address, count = 20) {
  const data = await fetchExplorerAPI({
    module: 'account',
    action: 'tokentx',
    address,
    startblock: 0,
    endblock: 99999999,
    page: 1,
    offset: count,
    sort: 'desc',
  });
  return data.result || [];
}

export async function getTokenBalances(address) {
  const data = await fetchExplorerAPI({
    module: 'account',
    action: 'tokenlist',
    address,
  });
  return data.result || [];
}

export const MANTLE_CHAIN = {
  chainId: '0x1388',
  chainName: 'Mantle',
  rpcUrls: ['https://rpc.mantle.xyz'],
  blockExplorerUrls: ['https://mantlescan.xyz'],
  nativeCurrency: { name: 'MNT', symbol: 'MNT', decimals: 18 },
};
