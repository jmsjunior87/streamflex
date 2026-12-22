import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Check, X, ArrowLeft } from 'lucide-react';
import { Profile, getDefaultProfiles } from '@/types/Profile';
import { isSharedProfilesApiConfigured, loadSharedProfiles, saveSharedProfiles } from '@/lib/sharedProfilesApi';

interface ProfileManagerProps {
  onProfileSelect: (profile: Profile) => void;
}

const defaultAvatars = ['\u{1F984}', '\u{1F431}', '\u{1F436}', '\u{1F98A}', '\u{1F438}', '\u{1F43C}', '\u{1F98B}', '\u{1F31F}'];
const characterAvatars = [
  { name: 'Gumball', url: 'https://drive.google.com/thumbnail?id=1_AN9BrsHo1u5vhhpSIl2yGAfhrGZCIQd&sz=w256' },
  { name: 'Darwin', url: 'https://drive.google.com/thumbnail?id=1w7iWpIsQ-fx7GyLLZMk1obSyZhfehz9m&sz=w256' },
  { name: 'Anais', url: 'https://drive.google.com/thumbnail?id=13QnDS114kc3eRCUnkPjXSaie0KRdBBZf&sz=w256' },
  { name: 'Nicole', url: 'https://drive.google.com/thumbnail?id=1JrNYsm5iK74wRCZ4avDQCvzyGQcCYvxK&sz=w256' },
  { name: 'Richard', url: 'https://drive.google.com/thumbnail?id=1sXSCFWKE9iYoTctLQBLQBJBJwhdQH33f&sz=w256' },
];
const torajoAvatars = [
  { name: 'Torajo', url: 'https://drive.google.com/thumbnail?id=1044AcZiZA_LT3d6JCqN8JK99xTjipnZL&sz=w256' },
  { name: 'Morajo', url: 'https://drive.google.com/thumbnail?id=1ArcjhMQMpsoKBKOpNzsqEw4FikE8CSwU&sz=w256' },
  { name: 'Zulmi', url: 'https://drive.google.com/thumbnail?id=1WNUG63qbB_KOuM9zw1KETIVZSHL6CaMw&sz=w256' },
  { name: 'Linn', url: 'https://drive.google.com/thumbnail?id=1WyQhvJpMxzaTQM7ncvEHqkZzbZLHAND8&sz=w256' },
  { name: 'Azedo', url: 'https://drive.google.com/thumbnail?id=1TjQcktdEpJN9RYWtzkAa6WNrlvzp8Iw0&sz=w256' },
  { name: 'Pessy', url: 'https://drive.google.com/thumbnail?id=1_2v4wvO_w6IPKViT5yNrewt8y24rucwl&sz=w256' },
  { name: 'Jay', url: 'https://drive.google.com/thumbnail?id=1cidNGRtzXWekeInnswfLr3WgZYIUcxcp&sz=w256' },
  { name: 'Margo', url: 'https://drive.google.com/thumbnail?id=1XyRBcsKPvGav8PAFymeaCmDDc5OUojGM&sz=w256' },
];
const batatinhaAvatars = [
  { name: 'Batatinha', url: 'https://drive.google.com/thumbnail?id=1C7eiWnGTxkdAh7u2L4wfn-1B3PJZGB18&sz=w256' },
  { name: 'Kode', url: 'https://drive.google.com/thumbnail?id=1MWx3VHcEdaOysztLU8L_Y69sVGBK2TYd&sz=w256' },
  { name: 'Sunny', url: 'https://drive.google.com/thumbnail?id=1q5YCd9dH4xMmfu2En0cX3-rEdsL4t35X&sz=w256' },
  { name: 'Yuyu', url: 'https://drive.google.com/thumbnail?id=14Qi7C2E2qUbxTpTvAPASVAU9x93PHqrS&sz=w256' },
  { name: 'Névoa', url: 'https://drive.google.com/thumbnail?id=1wx6vEtiNd_VGwEDKXIB5C8hHTrCo6-YX&sz=w256' },
];
const isImageAvatar = (avatar: string) => avatar.startsWith('https://drive.google.com/thumbnail?id=');
type AvatarPickerTarget = {
  profile: Omit<Profile, 'id'>;
  onChange: (profile: Omit<Profile, 'id'>) => void;
};

export const ProfileManager: React.FC<ProfileManagerProps> = ({ onProfileSelect }) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [newProfile, setNewProfile] = useState<Omit<Profile, 'id'> | null>(null);
  const [avatarPickerTarget, setAvatarPickerTarget] = useState<AvatarPickerTarget | null>(null);
  const [syncStatus, setSyncStatus] = useState<'loading' | 'shared' | 'local' | 'error'>(
    isSharedProfilesApiConfigured ? 'loading' : 'local',
  );

  useEffect(() => {
    let cancelled = false;
    const defaultProfiles = getDefaultProfiles();
    let savedProfiles: Profile[] | null = null;

    try {
      const saved = localStorage.getItem('profiles');
      const parsed: unknown = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed)) {
        savedProfiles = parsed.filter((profile): profile is Profile =>
          Boolean(profile) &&
          typeof profile.id === 'string' &&
          typeof profile.name === 'string' &&
          typeof profile.avatar === 'string',
        );
      }
    } catch {
      savedProfiles = null;
    }

    const localProfiles = savedProfiles?.length ? savedProfiles : defaultProfiles;
    if (!isSharedProfilesApiConfigured) {
      setProfiles(localProfiles);
      localStorage.setItem('profiles', JSON.stringify(localProfiles));
      setSyncStatus('local');
      return () => { cancelled = true; };
    }

    const load = async () => {
      try {
        const sharedProfiles = await loadSharedProfiles();
        if (cancelled) return;
        if (sharedProfiles.length > 0) {
          setProfiles(sharedProfiles);
          localStorage.setItem('profiles', JSON.stringify(sharedProfiles));
        } else {
          await saveSharedProfiles(localProfiles);
          if (cancelled) return;
          setProfiles(localProfiles);
          localStorage.setItem('profiles', JSON.stringify(localProfiles));
        }
        setSyncStatus('shared');
      } catch {
        if (!cancelled) {
          setProfiles(localProfiles);
          setSyncStatus('error');
        }
      }
    };

    void load();
    return () => { cancelled = true; };
  }, []);
  const saveProfiles = (updatedProfiles: Profile[]) => {
    localStorage.setItem('profiles', JSON.stringify(updatedProfiles));
    setProfiles(updatedProfiles);
    if (isSharedProfilesApiConfigured) {
      void saveSharedProfiles(updatedProfiles)
        .then(() => setSyncStatus('shared'))
        .catch(() => setSyncStatus('error'));
    }
  };

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
  };

  const handleCreateProfile = () => {
    console.log('Creating new profile');
    setNewProfile({ name: '', avatar: defaultAvatars[0] });
  };

  const handleSaveNewProfile = () => {
    console.log('Saving new profile:', newProfile);
    if (newProfile && newProfile.name.trim()) {
      const newProfileWithId: Profile = {
        ...newProfile,
        id: Date.now().toString(),
      };
      const updatedProfiles = [...profiles, newProfileWithId];
      saveProfiles(updatedProfiles);
      setNewProfile(null);
    } else {
      alert('Por favor, preencha o nome do perfil.');
    }
  };

  const handleSaveEditProfile = () => {
    if (editingProfile && editingProfile.name.trim()) {
      const updatedProfiles = profiles.map(p => 
        p.id === editingProfile.id ? editingProfile : p
      );
      saveProfiles(updatedProfiles);
      setEditingProfile(null);
    } else {
      alert('Por favor, preencha o nome do perfil.');
    }
  };

  const handleDeleteProfile = (profileId: string) => {
    const updatedProfiles = profiles.filter(p => p.id !== profileId);
    saveProfiles(updatedProfiles);
  };

  const handleProfileClick = (profile: Profile) => {
    onProfileSelect(profile);
  };

  const chooseAvatar = (avatar: string) => {
    if (!avatarPickerTarget) return;
    avatarPickerTarget.onChange({ ...avatarPickerTarget.profile, avatar });
    setAvatarPickerTarget(null);
  };

  const renderProfileForm = (profile: Omit<Profile, 'id'>, onChange: (profile: Omit<Profile, 'id'>) => void, onSave: () => void, onCancel: () => void) => (
    <div className="flex flex-col items-center space-y-4 p-6 bg-card text-card-foreground rounded-3xl shadow-xl">
      <input
        type="text"
        value={profile.name}
        onChange={(e) => onChange({ ...profile, name: e.target.value })}
        placeholder="Nome do perfil"
        className="w-full px-4 py-2 border border-border rounded-full bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <button
        type="button"
        onClick={() => setAvatarPickerTarget({ profile, onChange })}
        className="flex w-full items-center gap-4 rounded-2xl border border-border bg-background p-3 text-left transition hover:border-blue-400 hover:bg-accent"
      >
        <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-3xl">
          {isImageAvatar(profile.avatar) ? <img src={profile.avatar} alt="" className="h-full w-full object-cover" /> : profile.avatar}
        </span>
        <span className="font-semibold">Escolher foto do perfil</span>
      </button>
      <div className="flex space-x-4">
        <button onClick={onSave} className="px-4 py-2 bg-green-500 text-white rounded-full hover:bg-green-600">
          <Check className="w-5 h-5" />
        </button>
        <button onClick={onCancel} className="px-4 py-2 bg-red-500 text-white rounded-full hover:bg-red-600">
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  if (avatarPickerTarget) {
    return (
      <main className="min-h-screen bg-background px-4 py-8 text-foreground md:px-8">
        <div className="mx-auto max-w-7xl">
          <button
            type="button"
            onClick={() => setAvatarPickerTarget(null)}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium transition hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar para o perfil
          </button>
          <h1 className="mb-2 text-3xl font-bold md:text-5xl">Escolher foto do perfil</h1>
          <p className="mb-10 text-muted-foreground">Escolha uma imagem para {avatarPickerTarget.profile.name || 'seu perfil'}.</p>

          <section className="mb-12">
            <h2 className="mb-5 text-xl font-bold md:text-2xl">O Incrível Mundo de Gumball</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
              {characterAvatars.map(({ name, url }) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => chooseAvatar(url)}
                  className="group overflow-hidden rounded-2xl bg-card text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img src={url} alt={name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  </div>
                  <span className="block px-3 py-3 font-semibold">{name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="mb-5 text-xl font-bold md:text-2xl">Mundo Torajo</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
              {torajoAvatars.map(({ name, url }) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => chooseAvatar(url)}
                  className="group overflow-hidden rounded-2xl bg-card text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img src={url} alt={name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  </div>
                  <span className="block px-3 py-3 font-semibold">{name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="mb-5 text-xl font-bold md:text-2xl">Turma da Batatinha</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
              {batatinhaAvatars.map(({ name, url }) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => chooseAvatar(url)}
                  className="group overflow-hidden rounded-2xl bg-card text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img src={url} alt={name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  </div>
                  <span className="block px-3 py-3 font-semibold">{name}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-5 text-xl font-bold md:text-2xl">Avatares clássicos</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-8">
              {defaultAvatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => chooseAvatar(avatar)}
                  className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl bg-card text-5xl shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {avatar}
                  <span className="text-xs font-medium text-muted-foreground">Selecionar</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="text-center max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-8">
          Gerenciar Perfis
        </h1>
        <p className={`mb-6 text-sm ${syncStatus === 'error' ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
          {syncStatus === 'loading' && 'Conectando aos perfis compartilhados…'}
          {syncStatus === 'shared' && 'Perfis compartilhados e sincronizados.'}
          {syncStatus === 'local' && 'Perfis salvos apenas neste navegador até a API compartilhada ser configurada.'}
          {syncStatus === 'error' && 'Não foi possível sincronizar. As alterações podem não aparecer nos outros navegadores.'}
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-8">
          {profiles.map((profile) => (
            <div key={profile.id} className="relative group">
              {editingProfile?.id === profile.id ? (
                renderProfileForm(
                  editingProfile,
                  updated => setEditingProfile({ ...updated, id: editingProfile.id }),
                  handleSaveEditProfile,
                  () => setEditingProfile(null)
                )
              ) : (
                <button
                  onClick={() => handleProfileClick(profile)}
                  className="flex flex-col items-center space-y-4 p-6 rounded-3xl bg-card text-card-foreground hover:shadow-xl transition-all transform hover:scale-105 w-full"
                >
                  <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-4xl md:text-5xl shadow-lg">
                    {isImageAvatar(profile.avatar) ? (
                      <img src={profile.avatar} alt={`Avatar de ${profile.name}`} loading="lazy" className="h-full w-full rounded-full object-cover" />
                    ) : profile.avatar}
                  </div>
                  <span className="text-xl md:text-2xl font-bold text-foreground">
                    {profile.name}
                  </span>
                </button>
              )}
              {!editingProfile && (
                <div className="absolute top-2 right-2 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditProfile(profile);
                    }}
                    className="p-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProfile(profile.id);
                    }}
                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
          
          {newProfile ? (
            renderProfileForm(
              newProfile,
              setNewProfile,
              handleSaveNewProfile,
              () => setNewProfile(null)
            )
          ) : (
            <button
              onClick={handleCreateProfile}
              className="flex flex-col items-center justify-center space-y-4 p-6 rounded-3xl bg-card text-card-foreground hover:shadow-xl transition-all transform hover:scale-105 border-2 border-dashed border-border hover:border-blue-400"
            >
              <div className="w-24 h-24 md:w-32 md:h-32 bg-muted rounded-full flex items-center justify-center shadow-lg">
              <Plus className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground" />
              </div>
              <span className="text-xl md:text-2xl font-bold text-muted-foreground">
                Criar Perfil
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
