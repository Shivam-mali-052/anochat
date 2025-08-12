import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChatPreferences } from '@/types/chat';
import { useTheme } from './ThemeProvider';

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (preferences: ChatPreferences) => void;
  initialPreferences?: ChatPreferences;
}

const INTEREST_TAGS = [
  'music', 'gaming', 'movies', 'sports', 'travel', 'art', 'books', 'tech'
];

const LANGUAGES = [
  { value: 'any', label: 'Any Language' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ar', label: 'Arabic' },
];

export function PreferencesModal({ isOpen, onClose, onSave, initialPreferences }: PreferencesModalProps) {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [preferences, setPreferences] = useState<ChatPreferences>(
    initialPreferences || {
      safeMode: true,
      adultMode: false,
      language: 'any',
      interests: [],
      nickname: ''
    }
  );

  const toggleInterest = (interest: string) => {
    setPreferences(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleSave = () => {
    onSave(preferences);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Chat Preferences</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Safety Mode */}
          <div>
            <h3 className="font-semibold mb-3">Safety & Age Restriction</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="safe-mode">Safe Mode (Family Friendly)</Label>
                <Switch
                  id="safe-mode"
                  checked={preferences.safeMode}
                  onCheckedChange={(checked) => 
                    setPreferences(prev => ({ ...prev, safeMode: checked }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="adult-mode">18+ Mode</Label>
                <Switch
                  id="adult-mode"
                  checked={preferences.adultMode}
                  onCheckedChange={(checked) => 
                    setPreferences(prev => ({ ...prev, adultMode: checked }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Language Selection */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Language</Label>
            <Select
              value={preferences.language}
              onValueChange={(value) => 
                setPreferences(prev => ({ ...prev, language: value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map(lang => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Interest Tags */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Interests (optional)</Label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleInterest(tag)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    preferences.interests.includes(tag)
                      ? 'bg-primary/20 text-primary hover:bg-primary/30'
                      : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {tag.charAt(0).toUpperCase() + tag.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Nickname */}
          <div>
            <Label htmlFor="nickname" className="text-sm font-medium mb-3 block">
              Display Name (optional)
            </Label>
            <Input
              id="nickname"
              placeholder="Enter a nickname or leave blank"
              value={preferences.nickname || ''}
              onChange={(e) => 
                setPreferences(prev => ({ ...prev, nickname: e.target.value }))
              }
            />
            <p className="text-xs text-slate-500 mt-1">Will show as "You" if left blank</p>
          </div>

          {/* Theme Toggle */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Appearance</Label>
            <div className="flex items-center justify-between">
              <Label htmlFor="dark-mode">Dark Mode</Label>
              <Switch
                id="dark-mode"
                checked={isDarkMode}
                onCheckedChange={toggleDarkMode}
              />
            </div>
          </div>

          <Button onClick={handleSave} className="w-full">
            Save & Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
