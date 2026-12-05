/**
 * HUD — Builder D Module
 * Dark semi-transparent overlay with title, mood buttons, tour button
 */

import { MoodType } from '../utils/types.js';

interface HUDElements {
  hud: HTMLElement;
  moodButtons: Record<MoodType, HTMLButtonElement>;
  tourBtn: HTMLButtonElement;
}

function createHUDElement(): HUDElements {
  const hud = document.createElement('div');
  hud.id = 'gingerbread-hud';
  hud.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
    font-family: 'Segoe UI', system-ui, sans-serif;
    z-index: 100;
  `;

  // Title bar
  const titleBar = document.createElement('div');
  titleBar.style.cssText = `
    position: absolute;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    pointer-events: auto;
    text-align: center;
  `;
  titleBar.innerHTML = `
    <h1 style="
      margin: 0;
      font-size: 1.8rem;
      font-weight: 700;
      color: #F5F0E8;
      text-shadow: 0 2px 8px rgba(0,0,0,0.8);
      letter-spacing: 0.02em;
    ">Detty December — Gingerbread Lagos</h1>
    <p style="
      margin: 4px 0 0;
      font-size: 0.85rem;
      color: #D4A843;
      text-shadow: 0 1px 4px rgba(0,0,0,0.6);
    ">Built with Factory Workstreams for #Guildmas</p>
  `;

  // Mood buttons
  const moodBar = document.createElement('div');
  moodBar.style.cssText = `
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 12px;
    pointer-events: auto;
  `;

  const moods: Array<{ id: MoodType; label: string; color: string }> = [
    { id: 'noon', label: 'Harmattan Noon', color: '#D4A843' },
    { id: 'sunset', label: 'Lagos Sunset', color: '#FF6B35' },
    { id: 'night', label: 'Detty December Night', color: '#0D1B2A' },
  ];

  const moodButtons: Record<MoodType, HTMLButtonElement> = {} as Record<MoodType, HTMLButtonElement>;

  moods.forEach(({ id, label, color }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.dataset.mood = id;
    btn.style.cssText = `
      padding: 10px 20px;
      font-size: 0.85rem;
      font-weight: 600;
      color: #F5F0E8;
      background: rgba(93, 58, 26, 0.85);
      border: 2px solid ${color};
      border-radius: 24px;
      cursor: pointer;
      transition: all 0.2s ease;
      backdrop-filter: blur(8px);
      box-shadow: 0 2px 12px rgba(0,0,0,0.4);
    `;
    btn.addEventListener('mouseenter', () => {
      btn.style.background = color;
      btn.style.transform = 'translateY(-2px)';
      btn.style.boxShadow = `0 4px 16px ${color}80`;
    });
    btn.addEventListener('mouseleave', () => {
      if (btn.dataset.active !== 'true') {
        btn.style.background = 'rgba(93, 58, 26, 0.85)';
        btn.style.transform = 'translateY(0)';
        btn.style.boxShadow = '0 2px 12px rgba(0,0,0,0.4)';
      }
    });
    moodBar.appendChild(btn);
    moodButtons[id] = btn;
  });

  // Tour button
  const tourBtn = document.createElement('button');
  tourBtn.type = 'button';
  tourBtn.textContent = 'Start Tour';
  tourBtn.style.cssText = `
    position: absolute;
    bottom: 20px;
    right: 20px;
    padding: 12px 24px;
    font-size: 0.9rem;
    font-weight: 700;
    color: #5D3A1A;
    background: linear-gradient(135deg, #F4D35E, #F28C28);
    border: none;
    border-radius: 28px;
    cursor: pointer;
    pointer-events: auto;
    transition: all 0.2s ease;
    box-shadow: 0 4px 16px rgba(244, 211, 94, 0.5);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  `;
  tourBtn.addEventListener('mouseenter', () => {
    tourBtn.style.transform = 'scale(1.05)';
    tourBtn.style.boxShadow = '0 6px 24px rgba(244, 211, 94, 0.7)';
  });
  tourBtn.addEventListener('mouseleave', () => {
    tourBtn.style.transform = 'scale(1)';
    tourBtn.style.boxShadow = '0 4px 16px rgba(244, 211, 94, 0.5)';
  });

  // Keyboard hint
  const hint = document.createElement('div');
  hint.style.cssText = `
    position: absolute;
    bottom: 20px;
    left: 20px;
    font-size: 0.7rem;
    color: rgba(245, 240, 232, 0.6);
    pointer-events: none;
    text-shadow: 0 1px 2px rgba(0,0,0,0.5);
  `;
  hint.innerHTML = 'Click buildings to toggle lights • <kbd style="background:rgba(0,0,0,0.4);padding:1px 4px;border-radius:3px;margin:0 2px;">T</kbd> Tour • <kbd style="background:rgba(0,0,0,0.4);padding:1px 4px;border-radius:3px;margin:0 2px;">1/2/3</kbd> Moods';

  hud.appendChild(titleBar);
  hud.appendChild(moodBar);
  hud.appendChild(tourBtn);
  hud.appendChild(hint);

  document.body.appendChild(hud);

  return { hud, moodButtons, tourBtn };
}

export function setupHUD(
  initialMood: MoodType,
  onMoodChange: (mood: MoodType) => void,
  onTourToggle: () => void
): {
  setMood: (mood: MoodType) => void;
  setTourActive: (active: boolean) => void;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
} {
  const { hud, moodButtons, tourBtn } = createHUDElement();
  let currentMood = initialMood;
  let tourActive = false;

  // Mood button handlers
  Object.entries(moodButtons).forEach(([mood, btn]) => {
    btn.addEventListener('click', () => {
      onMoodChange(mood as MoodType);
    });
  });

  // Tour button handler
  tourBtn.addEventListener('click', () => {
    onTourToggle();
  });

  // Keyboard shortcuts
  function handleKeyDown(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

    switch (e.key.toLowerCase()) {
      case '1': onMoodChange('noon'); break;
      case '2': onMoodChange('sunset'); break;
      case '3': onMoodChange('night'); break;
      case 't': onTourToggle(); break;
    }
  }

  document.addEventListener('keydown', handleKeyDown);

  // Update active mood button
  function updateMoodButtons(): void {
    (Object.keys(moodButtons) as MoodType[]).forEach((mood) => {
      const btn = moodButtons[mood];
      const isActive = mood === currentMood;
      btn.dataset.active = isActive.toString();
      if (isActive) {
        btn.style.background = btn.style.borderColor;
        btn.style.transform = 'translateY(-2px)';
        btn.style.boxShadow = `0 4px 16px ${btn.style.borderColor}80`;
      } else {
        btn.style.background = 'rgba(93, 58, 26, 0.85)';
        btn.style.transform = 'translateY(0)';
        btn.style.boxShadow = '0 2px 12px rgba(0,0,0,0.4)';
      }
    });
  }

  // Update tour button
  function updateTourButton(): void {
    if (tourActive) {
      tourBtn.textContent = 'Stop Tour';
      tourBtn.style.background = 'linear-gradient(135deg, #E84C3D, #F28C28)';
      tourBtn.style.boxShadow = '0 4px 16px rgba(232, 76, 61, 0.5)';
    } else {
      tourBtn.textContent = 'Start Tour';
      tourBtn.style.background = 'linear-gradient(135deg, #F4D35E, #F28C28)';
      tourBtn.style.boxShadow = '0 4px 16px rgba(244, 211, 94, 0.5)';
    }
  }

  return {
    setMood(mood: MoodType) {
      currentMood = mood;
      updateMoodButtons();
    },
    setTourActive(active: boolean) {
      tourActive = active;
      updateTourButton();
    },
    setVisible(v: boolean) {
      hud.style.display = v ? 'block' : 'none';
    },
    dispose() {
      document.removeEventListener('keydown', handleKeyDown);
      hud.remove();
    },
  };
}
