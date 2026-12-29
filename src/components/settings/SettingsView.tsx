import React, { useState, useRef, useEffect } from 'react';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import defaultAvatar from '../../assets/images/user_avatar_profile_1793690966854.jpg';
import {
  Sun,
  Moon,
  Laptop,
  Download,
  Upload,
  Check,
  Sliders,
  User,
  ShieldAlert,
  Camera,
  RotateCcw,
} from 'lucide-react';

export function SettingsView() {
  const {
    data,
    updateProfile,
    exportDataAsJSON,
    importDataFromJSON,
    clearAllData,
    storageStatus,
  } = useLifeOS();

  const {
    theme,
    setTheme,
    accent,
    setAccent,
    reducedMotion,
    setReducedMotion,
    compactMode,
    setCompactMode,
  } = useTheme();

  // Profile fields
  const [name, setName] = useState(data.profile.name);
  const [role, setRole] = useState(data.profile.role);
  const [dailyFocusGoal, setDailyFocusGoal] = useState(data.profile.dailyFocusGoalMinutes);
  const [dailyTaskGoal, setDailyTaskGoal] = useState(data.profile.dailyTaskGoalCount);
  const [profileSaved, setProfileSaved] = useState(false);

  // Import feedback
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarStatus, setAvatarStatus] = useState<string | null>(null);

  // Keep the editable fields in sync after a successful backup restore.
  useEffect(() => {
    setName(data.profile.name);
    setRole(data.profile.role);
    setDailyFocusGoal(data.profile.dailyFocusGoalMinutes);
    setDailyTaskGoal(data.profile.dailyTaskGoalCount);
  }, [data.profile.name, data.profile.role, data.profile.dailyFocusGoalMinutes, data.profile.dailyTaskGoalCount]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Your Name',
      role: role.trim() || 'Personal Workspace',
      dailyFocusGoalMinutes: Math.max(15, Math.round(Number(dailyFocusGoal) || 120)),
      dailyTaskGoalCount: Math.max(1, Math.round(Number(dailyTaskGoal) || 5)),
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };


  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarStatus('Please choose an image file.');
      e.target.value = '';
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setAvatarStatus('Choose an image smaller than 8 MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 512;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) { setAvatarStatus('Could not process this image.'); return; }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        try {
          const compressedImage = canvas.toDataURL('image/jpeg', 0.82);
          updateProfile({ avatarUrl: compressedImage });
          setAvatarStatus('Profile photo saved on this device.');
          setProfileSaved(true);
          window.setTimeout(() => setProfileSaved(false), 2500);
        } catch {
          setAvatarStatus('Unable to save this image. Try a smaller photo.');
        }
      };
      image.onerror = () => setAvatarStatus('This image could not be opened.');
      image.src = String(reader.result);
    };
    reader.onerror = () => setAvatarStatus('Could not read the selected image.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const restoreDefaultAvatar = () => {
    updateProfile({ avatarUrl: defaultAvatar });
    setAvatarStatus('Default profile photo restored.');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 12 * 1024 * 1024) {
      setImportStatus('Choose a backup file smaller than 12 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;

      const success = await importDataFromJSON(content);

      if (success) {
        setImportStatus('Data imported successfully!');
      } else {
        setImportStatus('Failed to import: Invalid data or storage error.');
      }

      window.setTimeout(() => setImportStatus(null), 5000);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      setImportStatus('Could not read this backup file. Your current data is unchanged.');
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          System Preferences & Configuration
        </h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Personalize workspace theme, display density, profile goals, and manage your local database.
        </p>
      </div>

      {/* Profile Section */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800/80">
          <User className="w-4 h-4 text-neutral-500" />
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            User Profile & Productivity Targets
          </h3>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <img
              src={data.profile.avatarUrl}
              alt={data.profile.name}
              referrerPolicy="no-referrer"
              className="aether-profile-image"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = defaultAvatar; }}
            />
            <div className="min-w-[180px]">
              <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100">{name}</div>
              <div className="text-xs text-neutral-400 mb-2">Local Life OS Account · Stored on this device</div>
              <div className="flex flex-wrap items-center gap-2">
                <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" aria-label="Choose profile photo" />
                <button type="button" onClick={() => avatarInputRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-sm">
                  <Camera className="w-3.5 h-3.5" /> Change photo
                </button>
                <button type="button" onClick={restoreDefaultAvatar} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                  <RotateCcw className="w-3.5 h-3.5" /> Use default
                </button>
              </div>
              {avatarStatus && <p className="text-[11px] mt-2 text-emerald-600 dark:text-emerald-400">{avatarStatus}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Professional Title / Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Daily Focus Target (Minutes)
              </label>
              <input
                type="number"
                min={15}
                value={dailyFocusGoal}
                onChange={(e) => setDailyFocusGoal(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Daily Task Completion Target
              </label>
              <input
                type="number"
                min={1}
                value={dailyTaskGoal}
                onChange={(e) => setDailyTaskGoal(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {profileSaved && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                <Check className="w-3.5 h-3.5" />
                <span>Profile updated successfully!</span>
              </span>
            )}
            <div className="ml-auto">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Save Profile
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Interface Theme & Display Mode */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800/80">
          <Sliders className="w-4 h-4 text-neutral-500" />
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Appearance & Animation
          </h3>
        </div>

        <div className="space-y-6">
          {/* Theme selector */}
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Color Theme
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'light', label: 'Light Theme', icon: Sun },
                { id: 'dark', label: 'Dark Theme', icon: Moon },
                { id: 'system', label: 'System Automatic', icon: Laptop },
              ].map((t) => {
                const Icon = t.icon;
                const isSelected = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id as any)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-medium transition-all ${
                      isSelected
                        ? 'border-neutral-900 dark:border-white bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent colour selector */}
          <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-2">
              Accent Colour
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'aurora', label: 'Aurora', swatch: 'linear-gradient(135deg,#a78bfa,#5eead4)' },
                { id: 'ocean', label: 'Ocean', swatch: 'linear-gradient(135deg,#38bdf8,#2563eb)' },
                { id: 'ember', label: 'Ember', swatch: 'linear-gradient(135deg,#fb923c,#e11d48)' },
                { id: 'forest', label: 'Forest', swatch: 'linear-gradient(135deg,#4ade80,#0f766e)' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={accent === option.id}
                  onClick={() => setAccent(option.id as 'aurora' | 'ocean' | 'ember' | 'forest')}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    accent === option.id
                      ? 'border-violet-500 bg-violet-500/10 text-neutral-900 dark:text-white'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: option.swatch }} />
                  {option.label}
                  {accent === option.id && <Check className="ml-auto h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  Reduced Motion Mode
                </div>
                <div className="text-[11px] text-neutral-500">
                  Minimizes transitions and animated transforms for better accessibility and older laptop hardware.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReducedMotion(!reducedMotion)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  reducedMotion ? 'bg-neutral-900 dark:bg-white' : 'bg-neutral-300 dark:bg-neutral-700'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white dark:bg-neutral-900 transition-transform ${
                    reducedMotion ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  Compact Density Layout
                </div>
                <div className="text-[11px] text-neutral-500">
                  Tightens list row heights and spacing for higher data density on large screens.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCompactMode(!compactMode)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  compactMode ? 'bg-neutral-900 dark:bg-white' : 'bg-neutral-300 dark:bg-neutral-700'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white dark:bg-neutral-900 transition-transform ${
                    compactMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Management & Persistence */}
      <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800/80">
          <Download className="w-4 h-4 text-neutral-500" />
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Data Portability & Local Storage
          </h3>
        </div>

        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3">
          Your workspace is stored in this browser on this device. Export a backup regularly. It does not automatically sync to another browser or computer.
        </p>
        <div className={`mb-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
          storageStatus === 'saved'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300'
            : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200'
        }`}>
          <span className={`h-2 w-2 rounded-full ${storageStatus === 'saved' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          {storageStatus === 'saved'
            ? 'Workspace changes are being saved locally.'
            : 'Browser storage could not save the latest changes. Export a backup and check available storage.'}
        </div>

        {importStatus && (
          <div className="mb-4 p-2.5 rounded-lg text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
            {importStatus}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={exportDataAsJSON}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-750 transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json,application/json"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-750 transition-colors shadow-2xs cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON Backup</span>
          </button>

        </div>

        {/* Danger zone */}
        <div className="mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Clear Application Data</span>
            </div>
            <div className="text-[11px] text-neutral-500">
              Permanently clears all locally stored tasks, projects, habits, events, notes, and activity records.
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Are you sure you want to completely erase all data? This cannot be undone.')) {
                clearAllData();
              }
            }}
            className="px-3 py-1.5 text-xs font-medium text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 dark:border-rose-900 rounded-lg transition-colors cursor-pointer"
          >
            Erase All Data
          </button>
        </div>
      </div>
    </div>
  );
}
