import ComingSoon from "../components/ComingSoon";

// Paid plans are not available yet. The previous mock-up (prices, hiring
// partners, placement guarantees) described things that don't exist, so it was
// replaced; it is still in git history if it is needed as a design reference.
export default function UpgradeScreen() {
  return (
    <ComingSoon
      title="SkillBridge Pro"
      message="Paid plans aren't available yet. Everything you see in the app today is free. We'll tell you here when something new launches."
    />
  );
}
