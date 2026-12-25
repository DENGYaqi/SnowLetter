# 安全与隐私 · Security and privacy

## 保护你的星球

- 本机模式默认只监听 `127.0.0.1`。同一 Wi-Fi 试玩会开放一个 HTTP 地址，连接到该网络的其他设备也可能访问。仅在可信网络使用，结束后停止服务。不要把此端口转发到公网。
- 信件正文和草稿保存在浏览器的本机存档中。有设备或浏览器访问权限的人可能读到这些内容。日期锁依赖本机时钟。
- 导出的备份使用单独密码加密。不要把备份与密码一起发给别人。礼物卡链接、二维码、恢复码、数据库文件和个人照片都不应放进仓库或问题报告。
- 领取、保存和恢复接口用于本地测试。局域网试玩不会开放这些接口。仓库中没有启用长期在线保存的服务。换设备前先[导出备份](打开与存档说明.md)。

## 反馈问题

使用空白测试世界复现问题，记录游戏版本、系统、浏览器版本和必要操作。请勿在公开讨论中附上真实凭证、备份、私人信件或可识别个人的信息。

若仓库的 Security 页面提供 **Report a vulnerability**，请通过该入口私下报告安全问题。若入口不可用，请先联系维护者索取私密渠道，仅说明需要安全联络，不要公开具体细节。

## For players and reviewers

Use LAN mode on trusted Wi-Fi only. It serves HTTP and disables gift claims and sync. Stop the server after use. Do not forward its port to the internet.

Local records include letter text. Changing the device clock can open a letter early. Export an encrypted backup before switching devices and keep its password separately. Never post gift links, QR codes, recovery codes, database files, backups or personal letters.

Reproduce issues with a disposable world. Include only the version, platform and necessary steps. For sensitive reports use **Security → Report a vulnerability** if available. Otherwise request a private contact channel from the maintainer before sharing details.
