import { KeyboardAvoidingView } from "react-native";

// Keeps its content above the on-screen keyboard.
//
// On Android the app is edge-to-edge, so the system no longer resizes the
// window when the keyboard opens, and a KeyboardAvoidingView without a
// `behavior` leaves inputs hidden under the keyboard. "padding" works on both
// platforms (Expo: docs.expo.dev/guides/keyboard-handling). Wrap whatever should
// move up: the ScrollView of a form, or the contents of a Modal with an input.
// If it sits under a navigation header, pass that header's height as
// `keyboardVerticalOffset`.
export default function KeyboardAvoider({ children, style, ...rest }) {
  return (
    <KeyboardAvoidingView behavior="padding" style={[{ flex: 1 }, style]} {...rest}>
      {children}
    </KeyboardAvoidingView>
  );
}
