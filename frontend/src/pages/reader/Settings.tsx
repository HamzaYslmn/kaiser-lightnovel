import { SETTING_GROUPS, useSettingsStore, type SettingsState } from '@/store/settings';

export default function Settings() {
  const settings = useSettingsStore();
  return (Object.keys(SETTING_GROUPS) as (keyof SettingsState)[]).map((key) => {
    const { label, options } = SETTING_GROUPS[key];
    return (
      <fieldset key={key} className="mb-5">
        <legend className="mb-2 text-xs text-(--muted)">{label}</legend>
        <div className="grid grid-flow-col auto-cols-fr gap-1 rounded-xl bg-(--fill) p-1">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={settings[key] === o.value}
              onClick={() => settings.update({ [key]: o.value })}
              className="rounded-lg px-1 py-2.5 text-sm text-(--muted) transition-colors hover:text-(--text) aria-pressed:bg-(--accent) aria-pressed:text-(--bg)"
            >
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>
    );
  });
}
