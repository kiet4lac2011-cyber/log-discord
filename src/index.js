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
const Logger = require("./utils/logger");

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
      },
      webhookLogging: false,
      webhookURL: ""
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

    // Attach modules for compatibility
    this.logger = Logger;
    this.utils = require("./utils/discordUtils");
    
    this.setupEvents();
  }

  /* ================= CONFIG ================= */

  ensureConfig() {
    if (!fs.existsSync(this.configPath)) {
      fs.writeFileSync(
        this.configPath,
        JSON.stringify(this.defaultConfig, null, 4)
      );
      Logger.warn("Đã tạo config.json. Hãy chỉnh token trước khi chạy lại.");
      process.exit(1);
    }
  }

  loadConfig() {
    try {
      delete require.cache[require.resolve(this.configPath)];
      return require(this.configPath);
    } catch (e) {
      Logger.error("Lỗi khi tải config.json:", e);
      return this.defaultConfig;
    }
  }

  /* ================= LOGGER (Legacy Support) ================= */

  rainbow(text) {
    return Logger.rainbow(text);
  }

  logStartup() {
    // Handled by eventHandler but kept for legacy API compatibility
  }

  logUser(user, command) {
    Logger.cmd(user, command);
  }

  /* ================= LOADER ================= */

  loadCommands() {
    require("./handlers/commandHandler")(this);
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
        Logger.success(`Plugin loaded: ${folder}`);
      } catch (e) {
        Logger.error(`Failed to load plugin ${folder}:`, e);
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
    require("./handlers/eventHandler")(this);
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
        Logger.info(`Launching shard ${shard.id}`)
      );

      return manager.spawn();
    }

    this.loadCommands();
    this.loadPlugins();
    this.client.login(this.config.token).catch(err => {
      Logger.error("Không thể đăng nhập vào Discord:", err);
    });
  }

}

module.exports = { LogDiscord };