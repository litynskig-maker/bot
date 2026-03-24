require("dotenv").config();

process.on("unhandledRejection", (err) => {
    console.error("UNHANDLED:", err);
});

process.on("uncaughtException", (err) => {
    console.error("UNCAUGHT:", err);
});

const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionsBitField,
    SlashCommandBuilder,
    REST,
    Routes,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require("discord.js");

// ===== CONFIG =====
const TOKEN = process.env.TOKEN;
const CLIENT_ID = "1475155632796602388";
const GUILD_ID = "1485268276614529085";

const CATEGORY_ID = "1485350128188526804";
const SUPPORT_ROLE_ID = "1485268276622921861";
const VERIFIED_ROLE_ID = "1485268276635238466";

const ROLE_KONKURS = "1485627884084265090";
const ROLE_PROMOCJE = "1485627057961697500";
const ROLE_OKAZJE = "1485627401672196146";

const WELCOME_CHANNEL_ID = "1485268277478555819";
const REGULAMIN_CHANNEL_ID = "1485268277478555822";

const BANNER_URL = "https://i.imgur.com/rlVTz4Z.png";
// ===================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

let ticketCounter = 0;

// ===== KOMENDY =====
const commands = [
    new SlashCommandBuilder().setName("panel").setDescription("Panel ticketów"),
    new SlashCommandBuilder().setName("weryfikacja").setDescription("Panel weryfikacji"),
    new SlashCommandBuilder().setName("panelrole").setDescription("Panel ról")
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

(async () => {
    await rest.put(
        Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
        { body: commands }
    );
    console.log("✅ Komendy zarejestrowane");
})();

client.once("ready", () => {
    console.log(`🔥 Zalogowano jako ${client.user.tag}`);
});

// ===== POWITALNIA =====
client.on("guildMemberAdd", async (member) => {

    const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if (!channel) return;

    const embed = new EmbedBuilder()
        .setColor("#2b2d31")
        .setTitle("`👋 AveShop × WITAMY`")
        .setDescription(
`> 📦 Dzięki za dołączenie na serwer **${member.guild.name}**
> 👤 Dołączono: <t:${Math.floor(member.joinedTimestamp / 1000)}:R>
> 📊 Jest nas: **${member.guild.memberCount} osób!**

📜 Regulamin: <#${REGULAMIN_CHANNEL_ID}>`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    channel.send({ embeds: [embed] });
});

// ===== INTERAKCJE =====
client.on("interactionCreate", async (interaction) => {

    try {

        // ===== TICKETY =====
        if (interaction.isChatInputCommand() && interaction.commandName === "panel") {

            const embed = new EmbedBuilder()
                .setColor("#1e1f22")
                .setTitle("AveShop • TICKETY")
                .setDescription("Wybierz kategorię")
                .setImage(BANNER_URL);

            const menu = new StringSelectMenuBuilder()
                .setCustomId("ticket_select")
                .addOptions([
                    { label: "Zakup", value: "zakup", emoji: "🛒" },
                    { label: "Pomoc", value: "pomoc", emoji: "❓" },
                    { label: "Rekrutacja", value: "rekrutacja", emoji: "📋" },
                    { label: "Inne", value: "inne", emoji: "📩" }
                ]);

            await interaction.reply({
                embeds: [embed],
                components: [new ActionRowBuilder().addComponents(menu)]
            });
        }

        if (interaction.isStringSelectMenu()) {

            await interaction.deferReply({ ephemeral: true });

            ticketCounter++;
            const type = interaction.values[0];

            const channel = await interaction.guild.channels.create({
                name: `ticket-${type}-${ticketCounter}`,
                type: ChannelType.GuildText,
                parent: CATEGORY_ID,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel] },
                    { id: SUPPORT_ROLE_ID, allow: [PermissionsBitField.Flags.ViewChannel] }
                ]
            });

            const btn = new ButtonBuilder()
                .setCustomId("close_ticket")
                .setLabel("🔒 Zamknij")
                .setStyle(ButtonStyle.Danger);

            await channel.send({
                content: `<@&${SUPPORT_ROLE_ID}>`,
                components: [new ActionRowBuilder().addComponents(btn)]
            });

            await interaction.editReply({ content: `✅ ${channel}` });
        }

        if (interaction.isButton() && interaction.customId === "close_ticket") {
            await interaction.reply({ content: "Zamykanie...", ephemeral: true });
            setTimeout(() => interaction.channel.delete(), 3000);
        }

        // ===== WERYFIKACJA =====
        if (interaction.commandName === "weryfikacja") {

            const embed = new EmbedBuilder()
                .setTitle("👑 Weryfikacja")
                .setDescription("Kliknij przycisk");

            const btn = new ButtonBuilder()
                .setCustomId("verify")
                .setLabel("Zweryfikuj")
                .setStyle(ButtonStyle.Success);

            return interaction.reply({
                embeds: [embed],
                components: [new ActionRowBuilder().addComponents(btn)]
            });
        }

        if (interaction.isButton() && interaction.customId === "verify") {

            const a = Math.floor(Math.random() * 10);
            const b = Math.floor(Math.random() * 10);
            const answer = a + b;

            const modal = new ModalBuilder()
                .setCustomId(`verify_${answer}`)
                .setTitle("Weryfikacja")
                .addComponents(
                    new ActionRowBuilder().addComponents(
                        new TextInputBuilder()
                            .setCustomId("ans")
                            .setLabel(`${a}+${b}`)
                            .setStyle(TextInputStyle.Short)
                    )
                );

            return interaction.showModal(modal);
        }

        if (interaction.isModalSubmit()) {

            const correct = interaction.customId.split("_")[1];
            const user = interaction.fields.getTextInputValue("ans");

            if (user === correct) {
                await interaction.member.roles.add(VERIFIED_ROLE_ID);
                await interaction.reply({ content: "✅ Zweryfikowany", ephemeral: true });
            } else {
                await interaction.reply({ content: "❌ Błąd", ephemeral: true });
            }
        }

        // ===== ROLE =====
        if (interaction.commandName === "panelrole") {

            const embed = new EmbedBuilder()
                .setDescription(`
\`\`\`
📢 POWIADOMIENIA
\`\`\`

\`\`\`
🎉 Konkursy
🔥 Promocje
⚡ Okazje
\`\`\`
                `);

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("konkurs").setLabel("Konkursy").setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId("promocje").setLabel("Promocje").setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId("okazje").setLabel("Okazje").setStyle(ButtonStyle.Danger)
            );

            return interaction.reply({ embeds: [embed], components: [row] });
        }

        if (interaction.isButton()) {

            const map = {
                konkurs: ROLE_KONKURS,
                promocje: ROLE_PROMOCJE,
                okazje: ROLE_OKAZJE
            };

            const roleId = map[interaction.customId];
            if (!roleId) return;

            if (interaction.member.roles.cache.has(roleId)) {
                await interaction.member.roles.remove(roleId);
                await interaction.reply({ content: "❌ Usunięto rolę", ephemeral: true });
            } else {
                await interaction.member.roles.add(roleId);
                await interaction.reply({ content: "✅ Nadano rolę", ephemeral: true });
            }
        }

    } catch (err) {
        console.error(err);
    }
});

client.login(TOKEN);