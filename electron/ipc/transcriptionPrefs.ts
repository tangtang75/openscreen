import { app, ipcMain } from "electron";
import { AppSettingsStore } from "../app-settings";
import type { WhisperModelTier } from "../stt/transcriptionContract";

/**
 * Durable transcription preferences — which Whisper model transcription runs on
 * (`WhisperModelTier`). A plain get/set pair, no change-push: the only reader is
 * the settings control that wrote the value, and the choice rides every
 * transcription request as `SttTranscribeRequest.model`, so nothing has to be
 * told live. Unlike the recording preferences, an unset field here defaults in
 * the store itself (`DEFAULT_TRANSCRIPTION_PREFERENCES`), so callers never see
 * a partial shape.
 */
export function registerTranscriptionPrefsHandlers(): {
	get(): WhisperModelTier;
	set(modelTier: WhisperModelTier): WhisperModelTier;
} {
	const settings = new AppSettingsStore(app.getPath("userData"));
	ipcMain.handle("get-transcription-prefs", (): WhisperModelTier => {
		return settings.getSnapshot().transcription.modelTier;
	});
	ipcMain.handle("set-transcription-prefs", (_, modelTier: WhisperModelTier): WhisperModelTier => {
		// Persist before returning, like `recordingPrefs`: the writer's optimistic
		// state must never survive a save that failed.
		return settings.setTranscriptionPreferences({ modelTier }).transcription.modelTier;
	});
	return {
		get: () => settings.getSnapshot().transcription.modelTier,
		set: (modelTier) => settings.setTranscriptionPreferences({ modelTier }).transcription.modelTier,
	};
}
