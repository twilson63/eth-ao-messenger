import { useState, useEffect } from 'react';
import { Web3Provider } from '@ethersproject/providers';
import { InjectedEthereumSigner } from '@dha-team/arbundles';
import { message } from '@permaweb/aoconnect';
import { X, Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
//import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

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

interface Tag {
  id: string;
  name: string;
  value: string;
}

interface MessageState {
  processId: string;
  content: string;
  customTags: Tag[];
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
    customTags: [],
    sending: false,
    result: null,
    error: null,
  });

  const [tagSuggestions, setTagSuggestions] = useState<string[]>([]);
  const [tagValidationErrors, setTagValidationErrors] = useState<{
    [key: string]: string;
  }>({});

  useEffect(() => {
    checkWalletConnection();
    loadTagSuggestions();
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', () => window.location.reload());
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener(
          'accountsChanged',
          handleAccountsChanged
        );
      }
    };
  }, []);

  const checkWalletConnection = async () => {
    if (!window.ethereum) return;

    try {
      // Add a small delay to ensure provider is initialized
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      });
      if (accounts && accounts.length > 0) {
        // Auto-connect if already authorized
        const provider = new Web3Provider(window.ethereum);
        const ethSigner = new InjectedEthereumSigner(provider);
        await ethSigner.setPublicKey();

        setWallet({
          connected: true,
          address: accounts[0],
          signer: ethSigner,
          provider,
        });
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
      // Don't show error for auto-connection check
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
      // First ensure we have the ethereum provider properly initialized
      if (window.ethereum._metamask) {
        // Force MetaMask to be the selected wallet if multiple wallets are installed
        window.ethereum.autoRefreshOnNetworkChange = false;
      }

      // Request accounts with a small delay to ensure provider is ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please unlock MetaMask.');
      }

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
      console.error('Wallet connection error:', error);
      
      // Provide more specific error messages
      let errorMessage = 'Failed to connect wallet';
      
      if (error.code === 4001) {
        errorMessage = 'Connection request was rejected. Please try again.';
      } else if (error.code === -32002) {
        errorMessage = 'A connection request is already pending. Please check MetaMask.';
      } else if (error.message) {
        errorMessage = `Failed to connect: ${error.message}`;
      }
      
      setMessageState(prev => ({
        ...prev,
        error: errorMessage,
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

  // Tag management functions
  const loadTagSuggestions = () => {
    try {
      const stored = localStorage.getItem('aobridge-tag-suggestions');
      if (stored) {
        setTagSuggestions(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading tag suggestions:', error);
    }
  };

  const saveTagSuggestions = (newSuggestions: string[]) => {
    try {
      localStorage.setItem(
        'aobridge-tag-suggestions',
        JSON.stringify(newSuggestions)
      );
    } catch (error) {
      console.error('Error saving tag suggestions:', error);
    }
  };

  const validateTag = (tag: Tag, allTags: Tag[]): string | null => {
    if (!tag.name.trim()) {
      return 'Tag name cannot be empty';
    }

    if (tag.name.includes(' ')) {
      return 'Tag names cannot contain spaces';
    }

    if (!tag.value.trim()) {
      return 'Tag value cannot be empty';
    }

    const duplicateNames = allTags.filter(
      t => t.id !== tag.id && t.name === tag.name
    );
    if (duplicateNames.length > 0) {
      return 'Tag name already exists';
    }

    return null;
  };

  const addTag = () => {
    if (messageState.customTags.length >= 20) {
      setTagValidationErrors(prev => ({
        ...prev,
        general: 'Maximum 20 custom tags allowed',
      }));
      return;
    }

    const newTag: Tag = {
      id: `tag-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      value: '',
    };

    setMessageState(prev => ({
      ...prev,
      customTags: [...prev.customTags, newTag],
    }));

    // Clear general error when adding new tag
    setTagValidationErrors(prev => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { general, ...rest } = prev;
      return rest;
    });
  };

  const updateTag = (tagId: string, field: 'name' | 'value', value: string) => {
    setMessageState(prev => {
      const updatedTags = prev.customTags.map(tag =>
        tag.id === tagId ? { ...tag, [field]: value } : tag
      );
      return {
        ...prev,
        customTags: updatedTags,
      };
    });

    // Validate the updated tag
    const updatedTag = messageState.customTags.find(tag => tag.id === tagId);
    if (updatedTag) {
      const updatedTagWithNewValue = { ...updatedTag, [field]: value };
      const otherTags = messageState.customTags.filter(tag => tag.id !== tagId);
      const error = validateTag(updatedTagWithNewValue, otherTags);

      setTagValidationErrors(prev => ({
        ...prev,
        [tagId]: error || '',
      }));
    }
  };

  const removeTag = (tagId: string) => {
    setMessageState(prev => ({
      ...prev,
      customTags: prev.customTags.filter(tag => tag.id !== tagId),
    }));

    // Remove validation error for this tag
    setTagValidationErrors(prev => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { [tagId]: removed, ...rest } = prev;
      return rest;
    });
  };

  const clearTags = () => {
    setMessageState(prev => ({
      ...prev,
      customTags: [],
    }));
    // Clear all tag validation errors without unused variables
    setTagValidationErrors({});
  };

  const updateTagSuggestions = (tagName: string) => {
    if (!tagName.trim() || tagSuggestions.includes(tagName)) return;

    const newSuggestions = [tagName, ...tagSuggestions.slice(0, 19)]; // Keep max 20 suggestions
    setTagSuggestions(newSuggestions);
    saveTagSuggestions(newSuggestions);
  };

  const sendMessage = async () => {
    if (!wallet.signer || !messageState.processId || !messageState.content) {
      setMessageState(prev => ({
        ...prev,
        error: 'Please connect wallet and fill in all fields',
      }));
      return;
    }

    // Validate all custom tags before sending
    const tagErrors: { [key: string]: string } = {};
    let hasErrors = false;

    messageState.customTags.forEach(tag => {
      const error = validateTag(tag, messageState.customTags);
      if (error) {
        tagErrors[tag.id] = error;
        hasErrors = true;
      }
    });

    if (hasErrors) {
      setTagValidationErrors(tagErrors);
      setMessageState(prev => ({
        ...prev,
        error: 'Please fix tag validation errors before sending',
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
      // Combine default tags with custom tags
      const defaultTags = [
        { name: 'From-Ethereum', value: wallet.address || '' },
      ];

      const customTagsForMessage = messageState.customTags.map(tag => ({
        name: tag.name,
        value: tag.value,
      }));

      const allTags = [...defaultTags, ...customTagsForMessage];

      const result = await message({
        process: messageState.processId,
        data: messageState.content,
        tags: allTags,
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

      // Update tag suggestions with successfully used tag names
      messageState.customTags.forEach(tag => {
        if (tag.name.trim()) {
          updateTagSuggestions(tag.name.trim());
        }
      });

      setMessageState(prev => ({
        ...prev,
        sending: false,
        result: `Message sent successfully! ID: ${result}`,
        content: '',
        customTags: [], // Clear tags after successful send
      }));

      setTagValidationErrors({});
    } catch (error: any) {
      setMessageState(prev => ({
        ...prev,
        sending: false,
        error: `Failed to send message: ${error.message}`,
      }));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-[600px] mx-auto px-4 py-10">
        <div className="mx-auto w-full space-y-8">
          {/* Header */}

          <div className="space-y-6">
            {/* Wallet Connection Card */}
            <Card className="">
              <CardContent className="p-6 my-[20px] mx-[10px] ">
                <h2 className="text-lg font-medium mb-4">Wallet Connection</h2>
                {!wallet.connected ? (
                  <Button onClick={connectWallet} className="w-full h-10">
                    Connect MetaMask
                  </Button>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground mb-1">
                        Connected Address:
                      </p>
                      <p className="font-mono text-sm">
                        {wallet.address?.slice(0, 6)}...
                        {wallet.address?.slice(
                          Math.max(0, (wallet.address?.length || 0) - 4)
                        )}
                      </p>
                    </div>
                    <Button
                      onClick={disconnectWallet}
                      variant="outline"
                      className="w-full h-10"
                    >
                      Disconnect
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Message Form Card */}
            {wallet.connected && (
              <Card className="w-[600px] mx-auto">
                <CardContent className="p-6 space-y-5 y-[20px] mx-[10px]">
                  <h2 className="text-lg font-medium mb-1">Send Message to AO</h2>
                  {/* Process ID */}
                  <div className="">
                    <Label htmlFor="processId" className="text-sm font-normal">
                      Process ID
                    </Label>
                    <Input
                      id="processId"
                      data-testid="process-id"
                      value={messageState.processId}
                      onChange={e =>
                        setMessageState(prev => ({
                          ...prev,
                          processId: e.target.value,
                        }))
                      }
                      placeholder="Enter AO Process ID"
                      className="my-[8px] py-[8px] h-10"
                    />
                  </div>

                  {/* Message Content */}
                  <div className="space-y-2">
                    <Label htmlFor="content" className="text-sm font-normal">
                      Message Content
                    </Label>
                    <Textarea
                      id="content"
                      data-testid="content"
                      value={messageState.content}
                      onChange={e =>
                        setMessageState(prev => ({
                          ...prev,
                          content: e.target.value,
                        }))
                      }
                      placeholder="Enter your message"
                      rows={4}
                      className="resize-none"
                    />
                  </div>
                  <div className="h-5">&nbsp;</div>
                  {/* Custom Tags Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Custom Tags</Label>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">
                          {messageState.customTags.length}/20
                        </span>
                        {messageState.customTags.length > 0 && (
                          <Button
                            onClick={clearTags}
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/5 transition-colors"
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            Clear All
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Tag List */}
                    {messageState.customTags.length > 0 && (
                      <div className="space-y-4">
                        {messageState.customTags.map(tag => (
                          <Card
                            key={tag.id}
                            data-testid="tag-row"
                            className="p-4 shadow-sm border-border/50 bg-muted/5"
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-1 grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                  <Label
                                    htmlFor={`tag-name-${tag.id}`}
                                    className="text-xs font-medium text-muted-foreground"
                                  >
                                    Name
                                  </Label>
                                  <Input
                                    id={`tag-name-${tag.id}`}
                                    data-testid="tag-name"
                                    value={tag.name}
                                    onChange={e =>
                                      updateTag(tag.id, 'name', e.target.value)
                                    }
                                    placeholder="Tag name (no spaces)"
                                    aria-invalid={!!tagValidationErrors[tag.id]}
                                    aria-describedby={
                                      tagValidationErrors[tag.id]
                                        ? `tag-error-${tag.id}`
                                        : undefined
                                    }
                                    className={cn(
                                      'h-9 text-sm',
                                      tagValidationErrors[tag.id] &&
                                        'border-destructive focus:ring-destructive'
                                    )}
                                    list={`suggestions-${tag.id}`}
                                  />
                                  <datalist id={`suggestions-${tag.id}`}>
                                    {tagSuggestions.map((suggestion, index) => (
                                      <option key={index} value={suggestion} />
                                    ))}
                                  </datalist>
                                </div>
                                <div className="space-y-1.5">
                                  <Label
                                    htmlFor={`tag-value-${tag.id}`}
                                    className="text-xs font-medium text-muted-foreground"
                                  >
                                    Value
                                  </Label>
                                  <Input
                                    id={`tag-value-${tag.id}`}
                                    data-testid="tag-value"
                                    value={tag.value}
                                    onChange={e =>
                                      updateTag(tag.id, 'value', e.target.value)
                                    }
                                    placeholder="Tag value"
                                    className={cn(
                                      'h-9 text-sm',
                                      tagValidationErrors[tag.id] &&
                                        'border-destructive focus:ring-destructive'
                                    )}
                                  />
                                </div>
                              </div>
                              <Button
                                onClick={() => removeTag(tag.id)}
                                data-testid="remove-tag"
                                variant="ghost"
                                size="sm"
                                className="h-9 w-9 p-0 mt-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                aria-label="Remove tag"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                            {tagValidationErrors[tag.id] && (
                              <Alert
                                className="mt-3 py-2"
                                variant="destructive"
                              >
                                <AlertDescription
                                  id={`tag-error-${tag.id}`}
                                  className="text-xs"
                                >
                                  {tagValidationErrors[tag.id]}
                                </AlertDescription>
                              </Alert>
                            )}
                          </Card>
                        ))}
                      </div>
                    )}

                    <div className="h-5">&nbsp;</div>
                    {/* Add Tag Button */}
                    <Button
                      onClick={addTag}
                      data-testid="add-tag"
                      disabled={messageState.customTags.length >= 20}
                      variant="outline"
                      className="w-full h-10 border-dashed hover:bg-muted/50 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Custom Tag
                    </Button>

                    {/* General validation errors */}
                    {tagValidationErrors.general && (
                      <Alert variant="destructive" className="py-2">
                        <AlertDescription className="text-xs">
                          {tagValidationErrors.general}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* Default tags info */}
                    <Alert className="border-muted bg-muted/30">
                      <AlertDescription className="text-xs text-muted-foreground">
                        <span className="font-medium">
                          Default tags:
                        </span>{' '}
                        From-Ethereum=
                        <span className="font-mono ml-1">
                          {wallet.address?.slice(0, 6)}...
                          {wallet.address?.slice(
                            Math.max(0, (wallet.address?.length || 0) - 4)
                          )}
                        </span>
                      </AlertDescription>
                    </Alert>
                  </div>

                  {/* Send Button */}
                  <Button
                    onClick={sendMessage}
                    disabled={
                      messageState.sending ||
                      !messageState.processId ||
                      !messageState.content
                    }
                    className="w-full h-10"
                  >
                    {messageState.sending ? 'Sending...' : 'Send Message'}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Result/Error Messages */}
            {(messageState.result || messageState.error) && (
              <Alert 
                variant={messageState.error ? 'destructive' : 'default'}
                className="w-[500px] mx-auto"
              >
                <AlertDescription className="text-sm">
                  {messageState.error || messageState.result}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Footer */}
          <footer className="text-center mt-12 pb-4">
            <p className="text-xs text-muted-foreground">
              AO Messages (w MetaMask) v1.0.0
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default App;
