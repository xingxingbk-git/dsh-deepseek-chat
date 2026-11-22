export type WebsiteLifetime = 'retain' | 'immediate' | 'delayed';
export declare const WEBSITE_RELEASE_DELAY_MIN = 5;
export declare const WEBSITE_RELEASE_DELAY_MAX = 3600;
export declare const DEFAULT_WEBSITE_RELEASE_DELAY = 60;
export interface SwitchPreferences {
    readonly switchStyle: 'text' | 'icon';
    readonly switchOrder: 'chat-first' | 'harness-first';
    readonly chatLabel: string;
    readonly harnessLabel: string;
    readonly websiteLifetime: WebsiteLifetime;
    readonly websiteReleaseDelay: number;
    readonly shortcutEnabled: boolean;
    readonly shortcutChat: string;
    readonly shortcutHarness: string;
}
export declare const DEFAULT_SWITCH_PREFERENCES: SwitchPreferences;
/** One write to the switch preferences: labels keep their width limit, while
 * shortcut fields must be keyboard bindings (modifiers + one key), never label
 * text — their stored form is longer than a switch label by design. */
export declare function validSwitchPreference(field: keyof SwitchPreferences, value: unknown): boolean;
export declare const SWITCH_LABEL_LIMIT = 10;
/** Printable ASCII costs one; all other Unicode code points cost two. Never split surrogates. */
export declare function switchLabelWidth(value: string): number;
export declare const SWITCH_LABEL_PATTERN: RegExp;
export declare function validSwitchLabel(value: unknown): value is string;
export declare function parseSwitchPreferences(value: unknown): SwitchPreferences;
