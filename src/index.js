const { 
  Client, 
  GatewayIntentBits, 
  Collection, 
  ShardingManager,
  EmbedBuilder,
  ActivityType
} = require("discord.js");

const fs = require("fs");
const path = require("path");
const chalk = require("chalk");

class LogDiscord {

  constructor(options = {}) {

    this.root = process.cwd();
    this.configPath = path.join(this.root, "config.json");

    this.defaultConfig = {
      token: "YOUR_BOT_TOKEN",
      adminID: "YOUR_ADMIN_ID",
      prefix: "!",
      antiSpam: true,
      cooldown: 3000,
      shards: false,
      status: "online",
      activity: {
        name: "LogDiscord Framework",
        type: "Playing"
      }
    };

    this.ensureConfig();
    this.config = this.loadConfig();

    this.client = new Client({
      intents: Object.values(GatewayIntentBits),
      ...options
    });

    this.client.commands = new Collection();
    this.client.aliases = new Collection();
    this.cooldowns = new Collection();

    this.setupEvents();
  }

  /* ================= CONFIG ================= */

  ensureConfig() {
    if (!fs.existsSync(this.configPath)) {
      fs.writeFileSync(
        this.configPath,
        JSON.stringify(this.defaultConfig, null, 4)
      );
      console.log(chalk.yellow("⚠ Đã tạo config.json. Hãy chỉnh token trước khi chạy lại."));
      process.exit(1);
    }
  }

  loadConfig() {
    try {
      delete require.cache[require.resolve(this.configPath)];
      return require(this.configPath);
    } catch (e) {
      console.error(chalk.red("❌ Lỗi khi tải config.json:"), e);
      return this.defaultConfig;
    }
  }

  /* ================= LOGGER ================= */

  rainbow(text) {
    const colors = [
      chalk.red,
      chalk.yellow,
      chalk.green,
      chalk.cyan,
      chalk.blue,
      chalk.magenta,
      chalk.white
    ];
    return text.split("")
      .map((c, i) => colors[i % colors.length](c))
      .join("");
  }

  logStartup() {
    console.log(chalk.gray("========================================"));
    console.log(this.rainbow("🚀 LOG-DISCORD FRAMEWORK IS READY!"));
    console.log(chalk.cyan(`🤖 Bot: ${this.client.user.tag}`));
    console.log(chalk.green(`📌 Prefix: ${this.config.prefix}`));
    console.log(chalk.yellow(`📦 Discord.js: v${require("discord.js").version}`));
    
    if (this.client.shard)
      console.log(chalk.magenta(`💎 Shard-ID: ${this.client.shard.ids.join(",")}`));

    console.log(chalk.gray("========================================"));
  }

  logUser(user, command) {
    const time = new Date().toLocaleTimeString();
    console.log(chalk.gray(`[${time}] `) + chalk.green(`[CMD] `) + chalk.white(`${user} used ${command}`));
  }

  /* ================= LOADER ================= */

  loadCommands() {
    const cmdPath = path.join(this.root, "commands");
    if (!fs.existsSync(cmdPath)) {
      fs.mkdirSync(cmdPath, { recursive: true });
      return;
    }

    const loadDir = (dir) => {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
          loadDir(fullPath);
        } else if (file.endsWith(".js")) {
          try {
            const cmd = require(fullPath);
            if (cmd.name) {
              this.client.commands.set(cmd.name, cmd);
              if (cmd.aliases && Array.isArray(cmd.aliases)) {
                cmd.aliases.forEach(alias => this.client.aliases.set(alias, cmd.name));
              }
              console.log(chalk.blue(`[Loader] Loaded command: ${cmd.name}`));
            }
          } catch (e) {
            console.error(chalk.red(`[Loader] Failed to load ${file}:`), e);
          }
        }
      }
    };

    loadDir(cmdPath);
  }

  loadPlugins() {
    const pluginPath = path.join(this.root, "plugins");
    if (!fs.existsSync(pluginPath)) {
      fs.mkdirSync(pluginPath, { recursive: true });
      return;
    }

    const folders = fs.readdirSync(pluginPath);

    for (const folder of folders) {
      const fullPath = path.join(pluginPath, folder);
      if (!fs.statSync(fullPath).isDirectory()) continue;
      
      const file = path.join(fullPath, "index.js");
      if (!fs.existsSync(file)) continue;

      try {
        const plugin = require(file);
        if (typeof plugin.init === "function") {
          plugin.init(this);
        }
        console.log(this.rainbow(`[Plugin] Loaded: ${folder}`));
      } catch (e) {
        console.error(chalk.red(`[Plugin] Failed to load ${folder}:`), e);
      }
    }
  }

  /* ================= UTILS ================= */

  createEmbed(data) {
    return new EmbedBuilder(data)
      .setColor(data.color || 0x0099FF)
      .setTimestamp();
  }

  /* ================= EVENTS ================= */

  setupEvents() {

    this.client.once("ready", () => {
      this.logStartup();
      
      // Set status
      const activityType = ActivityType[this.config.activity.type] || ActivityType.Playing;
      this.client.user.setPresence({
        status: this.config.status,
        activities: [{
          name: this.config.activity.name,
          type: activityType
        }]
      });
    });

    this.client.on("messageCreate", async (msg) => {
      if (msg.author.bot || !msg.guild) return;
      if (!msg.content.startsWith(this.config.prefix)) return;

      const args = msg.content.slice(this.config.prefix.length).trim().split(/ +/);
      const cmdName = args.shift().toLowerCase();
      
      const actualCmdName = this.client.commands.has(cmdName) 
        ? cmdName 
        : this.client.aliases.get(cmdName);
        
      const command = this.client.commands.get(actualCmdName);
      if (!command) return;

      /* Admin Check */
      if (command.adminOnly && msg.author.id !== this.config.adminID) {
        return msg.reply("❌ Lệnh này chỉ dành cho Admin!");
      }

      /* Anti-spam / Cooldown */
      if (this.config.antiSpam) {
        if (!this.cooldowns.has(actualCmdName))
          this.cooldowns.set(actualCmdName, new Collection());

        const now = Date.now();
        const timestamps = this.cooldowns.get(actualCmdName);
        const cooldownAmount = (command.cooldown || this.config.cooldown || 3000);

        if (timestamps.has(msg.author.id)) {
          const expiration = timestamps.get(msg.author.id) + cooldownAmount;
          if (now < expiration) {
            const timeLeft = (expiration - now) / 1000;
            return msg.reply(`⚠️ Vui lòng đợi ${timeLeft.toFixed(1)}s trước khi dùng lại.`);
          }
        }

        timestamps.set(msg.author.id, now);
        setTimeout(() => timestamps.delete(msg.author.id), cooldownAmount);
      }

      try {
        this.logUser(msg.author.tag, actualCmdName);
        await command.execute(msg, args, this);
      } catch (error) {
        console.error(error);
        msg.reply("❌ Đã xảy ra lỗi khi thực hiện lệnh này!");
      }
    });
  }

  /* ================= START ================= */

  start() {

    if (this.config.shards && !process.env.SHARDING_CHILD) {
      const manager = new ShardingManager(
        require.main.filename,
        {
          token: this.config.token,
          totalShards: "auto"
        }
      );

      manager.on("shardCreate", shard =>
        console.log(this.rainbow(`[Shard] Launching shard ${shard.id}`))
      );

      return manager.spawn();
    }

    this.loadCommands();
    this.loadPlugins();
    this.client.login(this.config.token).catch(err => {
      console.error(chalk.red("❌ Không thể đăng nhập vào Discord:"), err.message);
    });
  }

}

module.exports = { LogDiscord };