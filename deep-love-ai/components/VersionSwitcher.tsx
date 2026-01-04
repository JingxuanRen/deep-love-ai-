import { useState } from 'react';
import { Smartphone, Monitor } from 'lucide-react';
import { Button } from './ui/button';

interface VersionSwitcherProps {
  currentVersion: 'desktop' | 'mobile';
  onSwitch: (version: 'desktop' | 'mobile') => void;
}

export function VersionSwitcher({ currentVersion, onSwitch }: VersionSwitcherProps) {
  return (
    <div className="fixed top-4 right-4 z-50 bg-white border-2 border-gray-300 rounded-lg shadow-xl p-2 flex gap-2">
      <Button
        variant={currentVersion === 'desktop' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onSwitch('desktop')}
        className="gap-2"
      >
        <Monitor className="w-4 h-4" />
        桌面版
      </Button>
      <Button
        variant={currentVersion === 'mobile' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onSwitch('mobile')}
        className="gap-2"
      >
        <Smartphone className="w-4 h-4" />
        移动版
      </Button>
    </div>
  );
}
