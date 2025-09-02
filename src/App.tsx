import { useState, useEffect } from 'react';
import { Web3Provider } from '@ethersproject/providers';
import { InjectedEthereumSigner } from '@dha-team/arbundles';
import { message } from '@permaweb/aoconnect';
import { X, Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';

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
      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      });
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
      <div className="container mx-auto px-4 py-10">
        <div className="mx-auto w-full max-w-lg space-y-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold mb-2">AO Messages</h1>
            <p className="text-sm text-muted-foreground">
              Send messages to AO processes using your Ethereum wallet
            </p>
          </div>

          <div className="absolute top-4 right-4">
            <ThemeToggle />
          </div>

          <div className="space-y-6">
            {/* Wallet Connection Card */}
            <Card className="p-6">
              <CardContent className="p-0">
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
              <Card className="p-6">
                <CardContent className="p-0 space-y-4">
                  <h2 className="text-lg font-medium">Send Message to AO</h2>
                  {/* Process ID */}
                  <div className="space-y-2">
                    <Label htmlFor="processId" className="text-sm font-normal">
                      Process ID
                    </Label>
                    <Input
                      id="processId"
                      value={messageState.processId}
                      onChange={e =>
                        setMessageState(prev => ({
                          ...prev,
                          processId: e.target.value,
                        }))
                      }
                      placeholder="Enter AO Process ID"
                      className="h-10 text-sm"
                    />
                  </div>

                  {/* Message Content */}
                  <div className="space-y-2">
                    <Label htmlFor="content" className="text-sm font-normal">
                      Message Content
                    </Label>
                    <Textarea
                      id="content"
                      value={messageState.content}
                      onChange={e =>
                        setMessageState(prev => ({
                          ...prev,
                          content: e.target.value,
                        }))
                      }
                      placeholder="Enter your message"
                      rows={4}
                      className="text-sm resize-none"
                    />
                  </div>

                  {/* Custom Tags Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-normal">Custom Tags</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {messageState.customTags.length}/20
                        </span>
                        {messageState.customTags.length > 0 && (
                          <Button
                            onClick={clearTags}
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Tag List */}
                    {messageState.customTags.length > 0 && (
                      <div className="space-y-2 sm:space-y-3">
                        {messageState.customTags.map(tag => (
                          <Card
                            key={tag.id}
                            className="p-3 sm:p-4 shadow-sm border-border/40"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                              <div className="flex-1 space-y-1.5 sm:space-y-2">
                                <div className="space-y-1 sm:space-y-1.5">
                                  <Label
                                    htmlFor={`tag-name-${tag.id}`}
                                    className="text-xs font-medium text-muted-foreground/90"
                                  >
                                    Tag Name
                                  </Label>
                                  <Input
                                    id={`tag-name-${tag.id}`}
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
                                      'h-9 sm:h-10 text-xs sm:text-[14px] border-border/60 focus:border-border focus:ring-2 focus:ring-ring/20 transition-all',
                                      tagValidationErrors[tag.id] &&
                                        'border-destructive'
                                    )}
                                    list={`suggestions-${tag.id}`}
                                  />
                                  <datalist id={`suggestions-${tag.id}`}>
                                    {tagSuggestions.map((suggestion, index) => (
                                      <option key={index} value={suggestion} />
                                    ))}
                                  </datalist>
                                </div>
                              </div>
                              <div className="flex-1 space-y-1.5 sm:space-y-2">
                                <div className="space-y-1 sm:space-y-1.5">
                                  <Label
                                    htmlFor={`tag-value-${tag.id}`}
                                    className="text-xs font-medium text-muted-foreground/90"
                                  >
                                    Tag Value
                                  </Label>
                                  <Input
                                    id={`tag-value-${tag.id}`}
                                    value={tag.value}
                                    onChange={e =>
                                      updateTag(tag.id, 'value', e.target.value)
                                    }
                                    placeholder="Tag value"
                                    className={cn(
                                      'h-9 sm:h-10 text-xs sm:text-[14px] border-border/60 focus:border-border focus:ring-2 focus:ring-ring/20 transition-all',
                                      tagValidationErrors[tag.id] &&
                                        'border-destructive'
                                    )}
                                  />
                                </div>
                              </div>
                              <Button
                                onClick={() => removeTag(tag.id)}
                                variant="ghost"
                                size="sm"
                                className="mt-0 sm:mt-6 h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/5 transition-colors self-start sm:self-auto"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                            {tagValidationErrors[tag.id] && (
                              <Alert
                                className="mt-2 sm:mt-3"
                                variant="destructive"
                              >
                                <AlertDescription
                                  id={`tag-error-${tag.id}`}
                                  className="text-xs sm:text-[13px]"
                                >
                                  {tagValidationErrors[tag.id]}
                                </AlertDescription>
                              </Alert>
                            )}
                          </Card>
                        ))}
                      </div>
                    )}

                    {/* Add Tag Button */}
                    <Button
                      onClick={addTag}
                      disabled={messageState.customTags.length >= 20}
                      variant="outline"
                      className="w-full h-9 sm:h-10 border-dashed border-border/60 hover:border-border hover:bg-muted/30 transition-all font-medium text-xs sm:text-[14px]"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Custom Tag
                    </Button>

                    {/* General validation errors */}
                    {tagValidationErrors.general && (
                      <Alert variant="destructive">
                        <AlertDescription className="text-xs sm:text-[13px]">
                          {tagValidationErrors.general}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* Default tags info */}
                    <Alert className="border-border/40 bg-muted/20">
                      <AlertDescription className="text-xs sm:text-[13px] text-muted-foreground/90">
                        <span className="font-medium">
                          Default tags included:
                        </span>{' '}
                        Action=Send-Message, From-Ethereum=
                        <Badge
                          variant="secondary"
                          className="ml-1 font-mono text-xs px-2 py-0.5 bg-background/60 border border-border/40"
                        >
                          {wallet.address?.slice(0, 6)}...
                          {wallet.address?.slice(
                            Math.max(0, (wallet.address?.length || 0) - 4)
                          )}
                        </Badge>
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
              <Alert variant={messageState.error ? 'destructive' : 'default'}>
                <AlertDescription className="text-sm">
                  {messageState.error || messageState.result}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Footer */}
          <footer className="text-center mt-8">
            <p className="text-xs text-muted-foreground">
              Ethereum-AO Bridge v1.0.0 | Solution 1: Monolithic SPA
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default App;
