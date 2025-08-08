import Web3 from 'web3';

let web3;

export const initWeb3 = async () => {
  if (window.ethereum) {
    try {
      // Request account access if needed
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      web3 = new Web3(window.ethereum);
      return {
        web3,
        account: (await web3.eth.getAccounts())[0]
      };
    } catch (error) {
      console.error("User denied account access");
      throw error;
    }
  } else if (window.web3) {
    // Legacy dapp browsers
    web3 = new Web3(window.web3.currentProvider);
    return {
      web3,
      account: (await web3.eth.getAccounts())[0]
    };
  } else {
    throw new Error("No Ethereum browser extension detected");
  }
};

export const getBalance = async (account) => {
  if (!web3) throw new Error("Web3 not initialized");
  const balance = await web3.eth.getBalance(account);
  return web3.utils.fromWei(balance, 'ether');
};

export const sendEther = async (from, to, amount) => {
  if (!web3) throw new Error("Web3 not initialized");
  const value = web3.utils.toWei(amount.toString(), 'ether');
  return await web3.eth.sendTransaction({
    from,
    to,
    value,
    gas: 21000 // Standard gas limit for simple ETH transfers
  });
};
