import React, { useState, useEffect } from 'react';
import { initWeb3, getBalance, sendEther } from '../../utils/web3';
import './Wallet.css';

const Wallet = () => {
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('0');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('');
  const [isConnected, setIsConnected] = useState(false);

  const connectWallet = async () => {
    // Prevent multiple clicks while connecting
    if (status.includes('Connecting') || status.includes('pending')) {
      return;
    }
    
    try {
      setStatus('Connecting to wallet...');
      
      // Add a small delay to prevent rapid consecutive clicks
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const { account } = await initWeb3();
      setAccount(account);
      setIsConnected(true);
      setStatus('Wallet connected!');
      
      // Get initial balance
      const initialBalance = await getBalance(account);
      setBalance(parseFloat(initialBalance).toFixed(4));
      
      // Update balance every 10 seconds
      const interval = setInterval(async () => {
        try {
          const updatedBalance = await getBalance(account);
          setBalance(parseFloat(updatedBalance).toFixed(4));
        } catch (err) {
          console.error('Error updating balance:', err);
        }
      }, 10000);
      
      return () => clearInterval(interval);
    } catch (error) {
      console.error('Connection error:', error);
      
      // More user-friendly error messages
      let errorMessage = 'Failed to connect to wallet.';
      if (error.message.includes('already pending')) {
        errorMessage = 'A connection request is already pending. Please check your MetaMask extension.';
      } else if (error.message.includes('rejected')) {
        errorMessage = 'Connection was rejected. Please try again and approve the connection in MetaMask.';
      } else if (error.message.includes('No Ethereum')) {
        errorMessage = 'No Ethereum wallet found. Please install MetaMask to continue.';
      } else {
        errorMessage = `Error: ${error.message}`;
      }
      
      setStatus(errorMessage);
      setIsConnected(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!recipient || !amount) {
      setStatus('Please fill in all fields');
      return;
    }
    
    try {
      setStatus('Sending transaction...');
      await sendEther(account, recipient, amount);
      setStatus('Transaction successful!');
      
      // Update balance after sending
      const updatedBalance = await getBalance(account);
      setBalance(parseFloat(updatedBalance).toFixed(4));
      
      // Clear form
      setRecipient('');
      setAmount('');
    } catch (error) {
      console.error(error);
      setStatus(`Error: ${error.message}`);
    }
  };

  // Format address for display
  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <div className="wallet-container">
      <h2>ETH Wallet</h2>
      
      {!isConnected ? (
        <button className="connect-btn" onClick={connectWallet}>
          Connect Wallet
        </button>
      ) : (
        <div className="wallet-info">
          <div className="wallet-address">
            <strong>Account:</strong> {formatAddress(account)}
          </div>
          <div className="wallet-balance">
            <strong>Balance:</strong> {balance} ETH
          </div>
          
          <form onSubmit={handleSend} className="send-form">
            <h3>Send ETH</h3>
            <div className="form-group">
              <input
                type="text"
                placeholder="Recipient Address"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="form-control"
              />
            </div>
            <div className="form-group">
              <input
                type="number"
                step="0.0001"
                placeholder="Amount (ETH)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="form-control"
              />
            </div>
            <button type="submit" className="send-btn">
              Send
            </button>
          </form>
        </div>
      )}
      
      {status && <div className="status">{status}</div>}
      
      <div className="receive-section">
        <h3>Receive ETH</h3>
        {isConnected ? (
          <div className="receive-address">
            <p>Your address:</p>
            <code>{account}</code>
          </div>
        ) : (
          <p>Connect your wallet to see your address</p>
        )}
      </div>
    </div>
  );
};

export default Wallet;
