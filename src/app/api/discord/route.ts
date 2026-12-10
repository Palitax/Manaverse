import { NextResponse } from "next/server";

// Valid channel targets
type AllowedChannel = "sell" | "trade" | "looking_for" | "bulk" | "test";

// Channel-specific styling for instant visual distinction in a single channel
const channelConfig: Record<
  AllowedChannel,
  {
    botName: string;
    avatarUrl: string;
    color: number;
    badge: string;
    channelTag: string;
  }
> = {
  sell: {
    botName: "Manacards+ · Kaufen",
    avatarUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png",
    color: 6079204, // #5CC2E4 (02 // Buy / Kaufen Facet)
    badge: "#KAUFEN · NEUES INSERAT",
    channelTag: "02 // KAUFEN",
  },
  trade: {
    botName: "Manacards+ · Tauschen",
    avatarUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/master-ball.png",
    color: 11969266, // #B6A2F2 (03 // Trade / Tauschen Facet)
    badge: "#TAUSCHEN · 1:1 TAUSCH",
    channelTag: "03 // TAUSCHEN",
  },
  looking_for: {
    botName: "Manacards+ · Gesucht",
    avatarUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png",
    color: 7656346, // #74D39A (04 // Seek / Gesucht Facet)
    badge: "#GESUCHT · GESUCH",
    channelTag: "04 // GESUCHT",
  },
  bulk: {
    botName: "Manacards+ · Ankauf",
    avatarUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png",
    color: 15249756, // #E8B15C (01 // Sell / Verkaufen Facet)
    badge: "#VERKAUFEN · ANKAUF",
    channelTag: "01 // VERKAUFEN",
  },
  test: {
    botName: "Manacards+ · System",
    avatarUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/safari-ball.png",
    color: 15298622, // #E9703E (Ember)
    badge: "SYSTEM · VERBINDUNGSTEST",
    channelTag: "TEST",
  },
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { channel, embed, content } = body;

    // Validate channel parameter strictly
    const validChannels: AllowedChannel[] = ["sell", "trade", "looking_for", "bulk", "test"];
    if (!channel || !validChannels.includes(channel)) {
      return NextResponse.json(
        { success: false, error: "Ungültiger oder fehlender Kanal-Typ." },
        { status: 400 }
      );
    }

    // Resolve webhook URL strictly from server environment variables:
    // Allows 1 master webhook (DISCORD_WEBHOOK_URL) or specific channel overrides
    let targetWebhookUrl: string | undefined;

    switch (channel) {
      case "sell":
        targetWebhookUrl = process.env.DISCORD_WEBHOOK_SELL || process.env.DISCORD_WEBHOOK_URL;
        break;
      case "trade":
        targetWebhookUrl = process.env.DISCORD_WEBHOOK_TRADE || process.env.DISCORD_WEBHOOK_URL;
        break;
      case "looking_for":
        targetWebhookUrl = process.env.DISCORD_WEBHOOK_LOOKING_FOR || process.env.DISCORD_WEBHOOK_URL;
        break;
      case "bulk":
        targetWebhookUrl = process.env.DISCORD_WEBHOOK_MANACARDS_BULK || process.env.DISCORD_WEBHOOK_URL;
        break;
      case "test":
        targetWebhookUrl = process.env.DISCORD_WEBHOOK_URL || process.env.DISCORD_WEBHOOK_SELL;
        break;
    }

    if (!targetWebhookUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "Auf dem Server ist weder DISCORD_WEBHOOK_URL noch eine spezifische Webhook-URL konfiguriert.",
          configured: false,
        },
        { status: 404 }
      );
    }

    // Ensure target URL is strictly a discord.com domain
    try {
      const parsedUrl = new URL(targetWebhookUrl);
      if (
        parsedUrl.protocol !== "https:" ||
        !parsedUrl.hostname.endsWith("discord.com") ||
        !parsedUrl.pathname.startsWith("/api/webhooks/")
      ) {
        return NextResponse.json(
          { success: false, error: "Server-Fehlkonfiguration: Ungültige Discord-Webhook-Domain." },
          { status: 500 }
        );
      }
    } catch {
      return NextResponse.json(
        { success: false, error: "Server-Fehlkonfiguration: Ungültiges URL-Format." },
        { status: 500 }
      );
    }

    const cfg = channelConfig[channel as AllowedChannel];

    // Generate full Acrylic Collector Slab PNG if slabData or card data is provided
    let slabBuffer: Buffer | null = null;
    const slabOptions =
      body.slabData ||
      (embed && embed.title
        ? {
            name: String(embed.title).replace(/^\[[^\]]+\]\s*/, ""),
            set: embed.fields?.find((f: { name?: string }) =>
              f.name?.toLowerCase().includes("set")
            )?.value,
            condition:
              embed.fields?.find((f: { name?: string }) =>
                f.name?.toLowerCase().includes("zustand")
              )?.value || "NM",
            language:
              embed.fields?.find((f: { name?: string }) =>
                f.name?.toLowerCase().includes("sprache")
              )?.value || "DE",
            price: embed.fields?.find((f: { name?: string }) => {
              const n = f.name?.toLowerCase() || "";
              return n.includes("preis") || n.includes("budget") || n.includes("etv");
            })?.value,
            photoUrl: embed.image?.url || body.photoUrl,
            type: channel,
            username: embed.fields?.find((f: { name?: string }) => {
              const n = f.name?.toLowerCase() || "";
              return n.includes("anbieter") || n.includes("gesucht") || n.includes("partner");
            })?.value,
          }
        : null);

    if (slabOptions) {
      try {
        const { generateSlabImageBuffer } = await import("@/lib/discord-slab-generator");
        slabBuffer = await generateSlabImageBuffer(slabOptions);
      } catch (err) {
        console.warn("Failed to generate slab PNG for Discord webhook:", err);
      }
    }

    // Sanitize and style embed data with distinctive branding
    const sanitizedEmbed = embed
      ? {
          author: {
            name: `${cfg.channelTag} · ${cfg.badge}`,
          },
          title: String(embed.title || "").slice(0, 256),
          description: String(embed.description || "").slice(0, 2048),
          color: typeof embed.color === "number" ? embed.color : cfg.color,
          fields: Array.isArray(embed.fields)
            ? embed.fields.slice(0, 12).map((f: { name?: string; value?: string; inline?: boolean }) => ({
                name: String(f.name || "").slice(0, 256),
                value: String(f.value || "").slice(0, 1024),
                inline: Boolean(f.inline),
              }))
            : [],
          image: slabBuffer
            ? { url: "attachment://manaforge-slab.png" }
            : embed.image?.url
            ? { url: String(embed.image.url) }
            : undefined,
          footer: {
            text: slabBuffer
              ? "Manacards+ Collector Slab • Echtheitszertifiziert"
              : "Manacards+ Community • Pokémon TCG Hub",
          },
          timestamp: new Date().toISOString(),
        }
      : undefined;

    const payload = {
      username: cfg.botName,
      avatar_url: cfg.avatarUrl,
      content: content ? String(content).slice(0, 2000) : undefined,
      embeds: sanitizedEmbed ? [sanitizedEmbed] : undefined,
    };

    let response: Response;

    if (slabBuffer) {
      // Send as multipart/form-data with attached slab PNG
      const formData = new FormData();
      formData.append("payload_json", JSON.stringify(payload));
      formData.append(
        "files[0]",
        new Blob([new Uint8Array(slabBuffer)], { type: "image/png" }),
        "manaforge-slab.png"
      );

      response = await fetch(targetWebhookUrl, {
        method: "POST",
        body: formData,
      });
    } else {
      // Standard JSON payload
      response = await fetch(targetWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Discord API verweigerte die Anfrage." },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Erfolgreich als '${cfg.badge}' an Discord übermittelt.`,
    });
  } catch (error) {
    console.error("Secure Discord dispatcher error:", error);
    return NextResponse.json(
      { success: false, error: "Interner Verarbeitungsfehler." },
      { status: 500 }
    );
  }
}
