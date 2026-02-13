const chalk = require("chalk");

class Logger {
    static info(text) {
        console.log(chalk.blue("ℹ [INFO] ") + chalk.white(text));
    }

    static success(text) {
        console.log(chalk.green("✔ [SUCCESS] ") + chalk.white(text));
    }

    static warn(text) {
        console.log(chalk.yellow("⚠ [WARN] ") + chalk.white(text));
    }

    static error(text, err) {
        console.log(chalk.red("❌ [ERROR] ") + chalk.white(text));
        if (err) console.error(err);
    }

    static cmd(user, command) {
        const time = new Date().toLocaleTimeString();
        console.log(
            chalk.gray(`[${time}] `) + 
            chalk.magenta("⚙ [CMD] ") + 
            chalk.cyan(user) + 
            chalk.white(" used ") + 
            chalk.yellow(command)
        );
    }

    static rainbow(text) {
        const colors = [
            chalk.red, chalk.yellow, chalk.green, 
            chalk.cyan, chalk.blue, chalk.magenta, chalk.white
        ];
        return text.split("")
            .map((c, i) => colors[i % colors.length](c))
            .join("");
    }
}

module.exports = Logger;