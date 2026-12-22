export async function sendGroupMeMessage(text: string) {
  const botId = process.env.GROUPME_BOT_ID;

  if (!botId) {
    // No bot configured: log instead of sending, so the flow still works without it.
    console.log(`\n[groupme] GROUPME_BOT_ID not configured — would have posted:\n${text}\n`);
    return;
  }

  await fetch("https://api.groupme.com/v3/bots/post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bot_id: botId, text }),
  });
}
