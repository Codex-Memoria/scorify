import ExpoModulesCore
import UIKit

/// Plays the click of the iPhone's keyboard for the keys the app draws, when the user's settings let it click.
public final class KeySoundModule: Module {
  public func definition() -> ModuleDefinition {
    Name("KeySound")

    AsyncFunction("play") {
      // Without a target, UIKit hands the action to the field being typed in, if there is one.
      UIApplication.shared.sendAction(#selector(UITextField.scorifyPlayKeySound), to: nil, from: nil, for: nil)
    }.runOnQueue(.main)
  }
}

/// Stands where the phone's keyboard would be, which UIKit asks of a field before it lets it click.
/// UIKit leaves out a view of no height, and lays this one out as 0 points: it clicks, and takes no room.
private final class ClickingInputView: UIView, UIInputViewAudioFeedback {
  let enableInputClicksWhenVisible = true

  init() {
    super.init(frame: CGRect(x: 0, y: 0, width: 0, height: 0.01))
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("made in code only")
  }
}

extension UITextField {
  @objc fileprivate func scorifyPlayKeySound() {
    // React Native keeps the phone's keyboard down with an empty view of its own, which cannot click. Without one, that keyboard is up.
    if let inputView, !(inputView is ClickingInputView) {
      self.inputView = ClickingInputView()
      reloadInputViews()
    }
    UIDevice.current.playInputClick()
  }
}
