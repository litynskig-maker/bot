require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionsBitField
} = require("discord.js");

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

// ===== CONFIG =====
const TOKEN = process.env.TOKEN;

const WELCOME_CHANNEL_ID = "1485268277478555819";
const REGULAMIN_CHANNEL_ID = "1485268277478555822";

const CATEGORY_ID = "1485350128188526804";
const SUPPORT_ROLE_ID = "1485268276622921861";

const ROLE_OKAZJE = "1485627401672196146";
const ROLE_PROMOCJE = "1485627057961697500";
const ROLE_SPRZEDAZ = "1485627401672196146";

const VERIFIED_ROLE_ID = "1485268276635238466";
// ===================

// READY
client.once("clientReady", () => {
    console.log(`🔥 Zalogowano jako ${client.user.tag}`);
});

// ===== POWITALNIA =====
client.on("guildMemberAdd", async (member) => {

    const embed = new EmbedBuilder()
        .setColor("#2b2d31")
        .setTitle("`📦 AVESHOP × WITAMY`")
        .setDescription(
`> \`📦\` Dzięki za dołączenie na serwer **${member.guild.name}**
> \`⏱️\` Dołączono: <t:${Math.floor(member.joinedTimestamp / 1000)}:R>
> \`👥\` Aktualnie jest nas: **${member.guild.memberCount} osób!**`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }));

    const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if (channel) channel.send({ embeds: [embed] });
});

// ===== INTERAKCJE =====
client.on("interactionCreate", async (interaction) => {

    // ===== PANEL TICKET =====
    if (interaction.isChatInputCommand() && interaction.commandName === "panel") {

        const embed = new EmbedBuilder()
            .setColor("#2b2d31")
            .setTitle("`📁 AVESHOP × STWÓRZ TICKET`")
            .setDescription(
`> \`📂\` Wybierz kategorię z menu poniżej, aby utworzyć ticketa!
> \`✖\` Odpowiedź otrzymasz do 24h, nie ma potrzeby pingowania!`
            );

        const menu = new StringSelectMenuBuilder()
            .setCustomId("ticket")
            .setPlaceholder("Nie wybrano żadnej z kategorii...")
            .addOptions([
                { label: "🛒 Zakup", value: "🛒 zakup" },
                { label: "📞 Pomoc", value: "📞 pomoc" },
                { label: "📝 Rekrutacja", value: "📝 rekrutacja" },
                { label: "👉 Inne", value: "👉 inne" }
            ]);

        return interaction.reply({
            embeds: [embed],
            components: [new ActionRowBuilder().addComponents(menu)]
        });
    }

    // ===== TWORZENIE TICKETA =====
    if (interaction.isStringSelectMenu() && interaction.customId === "ticket") {

        const type = interaction.values[0];

        const channel = await interaction.guild.channels.create({
            name: `ticket-${type}`,
            type: ChannelType.GuildText,
            parent: CATEGORY_ID,
            permissionOverwrites: [
                { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel] },
                { id: SUPPORT_ROLE_ID, allow: [PermissionsBitField.Flags.ViewChannel] }
            ]
        });

        const embed = new EmbedBuilder()
            .setColor("#2b2d31")
            .setTitle(`\`🛒 AVESHOP × ${type.toUpperCase()}\``)
            .setDescription(
`> \`👤\` **Informacje o użytkowniku:**
> \`┗\` Ping: ${interaction.user}
> \`┗\` Nick: **${interaction.user.username}**
> \`┗\` ID: \`${interaction.user.id}\``
            )
            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }));

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("close_ticket")
                .setLabel("Zamknij")
                .setStyle(ButtonStyle.Danger),

            new ButtonBuilder()
                .setCustomId("take_ticket")
                .setLabel("Przejmij")
                .setStyle(ButtonStyle.Success)
        );

        await channel.send({
            content: `<@&${SUPPORT_ROLE_ID}>`,
            embeds: [embed],
            components: [row]
        });

        return interaction.reply({ content: `✅ ${channel}`, ephemeral: true });
    }

    // ===== PRZYCISKI =====
    if (interaction.isButton()) {

        if (interaction.customId === "close_ticket") {
            await interaction.reply({ content: "Zamykanie...", ephemeral: true });
            setTimeout(() => interaction.channel.delete(), 3000);
        }

        if (interaction.customId === "take_ticket") {
            await interaction.reply({
                content: `🎫 Ticket przejęty przez ${interaction.user}`,
                ephemeral: false
            });
        }

        if (interaction.customId === "verify") {
            await interaction.member.roles.add(VERIFIED_ROLE_ID);
            return interaction.reply({
                content: "✅ Zweryfikowano!",
                ephemeral: true
            });
        }
    }

    // ===== WERYFIKACJA =====
    if (interaction.isChatInputCommand() && interaction.commandName === "weryfikacja") {

        const embed = new EmbedBuilder()
            .setColor("#2b2d31")
            .setTitle("`✅ AVESHOP × WERYFIKACJA`")
            .setDescription(
`> \`✔\` Aby się zweryfikować i otrzymać dostęp do serwera, kliknij poniższy przycisk

\`\`\`
(Po zweryfikowaniu będziemy mogli przywrócić cię na serwer gdy ten dostałby t3rma)
\`\`\``
            );

        const btn = new ButtonBuilder()
            .setCustomId("verify")
            .setLabel("Zweryfikuj")
            .setStyle(ButtonStyle.Success);

        return interaction.reply({
            embeds: [embed],
            components: [new ActionRowBuilder().addComponents(btn)]
        });
    }

    // ===== PANEL RÓL =====
    if (interaction.isChatInputCommand() && interaction.commandName === "panelrole") {

        const embed = new EmbedBuilder()
            .setColor("#2b2d31")
            .setTitle("`📢 AVESHOP × POWIADOMIENIA`")
            .setDescription(
`\`\`\`
Wybierz jakie powiadomienia chcesz otrzymywać
\`\`\``
            );

        const menu = new StringSelectMenuBuilder()
            .setCustomId("role")
            .setPlaceholder("Wybierz opcje")
            .addOptions([
                { label: "Okazje", value: "okazje" },
                { label: "Promocje", value: "promocje" },
                { label: "Szybka sprzedaż", value: "sprzedaz" }
            ]);

        return interaction.reply({
            embeds: [embed],
            components: [new ActionRowBuilder().addComponents(menu)]
        });
    }

    // ===== ROLE =====
    if (interaction.isStringSelectMenu() && interaction.customId === "role") {

        const map = {
            okazje: ROLE_OKAZJE,
            promocje: ROLE_PROMOCJE,
            sprzedaz: ROLE_SPRZEDAZ
        };

        const role = map[interaction.values[0]];
        if (!role) return;

        if (interaction.member.roles.cache.has(role)) {
            await interaction.member.roles.remove(role);
            return interaction.reply({ content: "❌ Usunięto rolę", ephemeral: true });
        } else {
            await interaction.member.roles.add(role);
            return interaction.reply({ content: "✅ Nadano rolę", ephemeral: true });
        }
    }

});

client.login(TOKEN);