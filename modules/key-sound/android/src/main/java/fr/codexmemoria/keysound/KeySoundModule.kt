package fr.codexmemoria.keysound

import android.content.Context
import android.media.AudioManager
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Plays the sound of Android's keyboard for the keys the app draws, when the user's settings let touches sound. */
class KeySoundModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("KeySound")

    AsyncFunction("play") {
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
      audio.playSoundEffect(AudioManager.FX_KEYPRESS_STANDARD)
    }
  }
}
