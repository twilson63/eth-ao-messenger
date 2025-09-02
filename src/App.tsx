import { useState, useEffect } from 'react';
import { Web3Provider } from '@ethersproject/providers';
import { InjectedEthereumSigner } from '@dha-team/arbundles';
import { message } from '@permaweb/aoconnect';
import './App.css';

declare global {
  interface Window {
    ethereum?: any;
  }
}

interface WalletState {
  connected: boolean;
  address: string | null;
  signer: InjectedEthereumSigner | null;
  provider: Web3Provider | null;
}

interface MessageState {
  processId: string;
  content: string;
  sending: boolean;
  result: string | null;
  error: string | null;
}

function App() {
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    signer: null,
    provider: null,
  });

  const [messageState, setMessageState] = useState<MessageState>({
    processId: import.meta.env.VITE_DEFAULT_AO_PROCESS || '',
    content: '',
    sending: false,
    result: null,
    error: null,
  });

  useEffect(() => {
    checkWalletConnection();
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', () => window.location.reload());
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    };
  }, []);

  const checkWalletConnection = async () => {
    if (!window.ethereum) return;
    
    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        await connectWallet();
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
    }
  };

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      setWallet(prev => ({ ...prev, address: accounts[0] }));
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      setMessageState(prev => ({
        ...prev,
        error: 'MetaMask is not installed. Please install it to continue.',
      }));
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const provider = new Web3Provider(window.ethereum);
      const ethSigner = new InjectedEthereumSigner(provider);
      await ethSigner.setPublicKey();

      setWallet({
        connected: true,
        address: accounts[0],
        signer: ethSigner,
        provider,
      });

      setMessageState(prev => ({ ...prev, error: null }));
    } catch (error: any) {
      setMessageState(prev => ({
        ...prev,
        error: `Failed to connect wallet: ${error.message}`,
      }));
    }
  };

  const disconnectWallet = () => {
    setWallet({
      connected: false,
      address: null,
      signer: null,
      provider: null,
    });
    setMessageState(prev => ({
      ...prev,
      result: null,
      error: null,
    }));
  };

  const sendMessage = async () => {
    if (!wallet.signer || !messageState.processId || !messageState.content) {
      setMessageState(prev => ({
        ...prev,
        error: 'Please connect wallet and fill in all fields',
      }));
      return;
    }

    setMessageState(prev => ({
      ...prev,
      sending: true,
      error: null,
      result: null,
    }));

    try {
      const result = await message({
        process: messageState.processId,
        data: messageState.content,
        tags: [
          { name: 'Action', value: 'Send-Message' },
          { name: 'From-Ethereum', value: wallet.address || '' },
        ],
        signer: async (createDataItem: any) => {
          const dataToSign = await createDataItem({
            publicKey: wallet.signer!.publicKey,
            type: 3,
            alg: 'secp256k1',
          });

          const signature = await wallet.signer!.sign(dataToSign);

          return {
            signature: signature,
            owner: wallet.signer!.publicKey,
          };
        },
      });

      setMessageState(prev => ({
        ...prev,
        sending: false,
        result: `Message sent successfully! ID: ${result}`,
        content: '',
      }));
    } catch (error: any) {
      setMessageState(prev => ({
        ...prev,
        sending: false,
        error: `Failed to send message: ${error.message}`,
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            Ethereum-AO Bridge
          </h1>
          <p className="text-gray-300">
            Send messages to AO processes using your Ethereum wallet
          </p>
        </header>

        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-xl font-semibold mb-4">Wallet Connection</h2>
            
            {!wallet.connected ? (
              <button
                onClick={connectWallet}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200"
              >
                Connect MetaMask
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-gray-700 p-3 rounded">
                  <span className="text-sm text-gray-400">Connected Address:</span>
                  <span className="font-mono text-sm">
                    {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
                  </span>
                </div>
                <button
                  onClick={disconnectWallet}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-200"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>

          {wallet.connected && (
            <div className="bg-gray-800 rounded-lg p-6 shadow-xl">
              <h2 className="text-xl font-semibold mb-4">Send Message to AO</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Process ID
                  </label>
                  <input
                    type="text"
                    value={messageState.processId}
                    onChange={(e) =>
                      setMessageState(prev => ({ ...prev, processId: e.target.value }))
                    }
                    placeholder="Enter AO Process ID"
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500 text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Message Content
                  </label>
                  <textarea
                    value={messageState.content}
                    onChange={(e) =>
                      setMessageState(prev => ({ ...prev, content: e.target.value }))
                    }
                    placeholder="Enter your message"
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500 text-white resize-none"
                  />
                </div>

                <button
                  onClick={sendMessage}
                  disabled={messageState.sending || !messageState.processId || !messageState.content}
                  className={`w-full font-bold py-3 px-4 rounded-lg transition duration-200 ${
                    messageState.sending || !messageState.processId || !messageState.content
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700'
                  } text-white`}
                >
                  {messageState.sending ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </div>
          )}

          {(messageState.result || messageState.error) && (
            <div
              className={`rounded-lg p-4 ${
                messageState.error
                  ? 'bg-red-900/30 border border-red-600'
                  : 'bg-green-900/30 border border-green-600'
              }`}
            >
              <h3 className={`font-semibold mb-2 ${
                messageState.error ? 'text-red-400' : 'text-green-400'
              }`}>
                {messageState.error ? 'Error' : 'Success'}
              </h3>
              <p className="text-sm">
                {messageState.error || messageState.result}
              </p>
            </div>
          )}
        </div>

        <footer className="text-center mt-12 text-gray-400 text-sm">
          <p>Ethereum-AO Bridge v1.0.0 | Solution 1: Monolithic SPA</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
