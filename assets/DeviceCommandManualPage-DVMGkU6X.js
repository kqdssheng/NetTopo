import{d as Z,a3 as O,c as o,b as t,f as u,w as v,j as X,v as $,t as a,k as N,g as d,e as K,h as c,F as b,r as V,n as j,s as T,x as S,z as E,q as Q,I as r,aU as W,aY as Y,Z as J,K as ee,ah as te,E as M,a1 as ie}from"./index-05IoCEPg.js";import{u as se}from"./usePageTheme-BPDhSAcz.js";import{c as ne}from"./clipboard-BK4rCOQB.js";import{_ as ae}from"./_plugin-vue_export-helper-DlAUqK2U.js";function e(R,A,y,C,m){return{id:R,title:A,description:y,code:C,tips:m}}const _=[{id:"huawei",name:"华为",cli:"VRP (Huawei)",sections:[{id:"hw-base",title:"基础与视图",items:[{id:"hw-sys",title:"进入系统视图、主机名、保存",description:"`<user>` 用户视图可 `save` 保存；`system-view` 进入配置视图，多数配置在此下发。`sysname` 设置主机名。本工具里「主机名/域名」会落在对应字段。",code:`system-view
sysname Core-SW
clock timezone BJ add 08:00:00
quit
save`,tips:"保存时若提示与下次启动相关，与 `save configuration` 行为随版本略有不同，以设备为准。"},{id:"hw-ssh",title:"SSH 用户与 Stelnet 服务",description:"本地用户+服务类型+SSH 用户。远程登录前需 `ssh server enable` 及 vty 的 `protocol inbound ssh`（因版本/型号有异，见该型号配置指南）。",code:`system-view
aaa
 local-user netop password irreversible-cipher <cipher>
 local-user netop service-type ssh terminal
 local-user netop privilege level 3
 quit
stelnet server enable
user-interface vty 0 4
 authentication-mode aaa
 protocol inbound ssh
 quit`,tips:"与拓扑里「管理账号、SSH 开关、AAA」对应；密码策略按等保/规范设置。"}]},{id:"hw-l2",title:"二层口：Access、Trunk、Hybrid",items:[e("hw-l2-1","Access 与 Trunk 典型","`port link-type access` + `port default vlan` 为接入口；`trunk` 用 `port trunk allow-pass vlan` 与 `pvid`（本征）。",`interface GigabitEthernet0/0/1
 description to-PC
 port link-type access
 port default vlan 10
 undo shutdown
 quit
interface GigabitEthernet0/0/2
 description Uplink-Trunk
 port link-type trunk
 port trunk allow-pass vlan 10 20 99
 port trunk pvid vlan 1
 undo shutdown
 quit`,"注意：部分版本关键字不同，以 `?` 为准。"),e("hw-l2-2","Hybrid 口（接 AP/语音+数据）","Hybrid 可以同口承载 tagged 与 untagged VLAN，常用于一口多业务。",`interface GigabitEthernet0/0/3
 port link-type hybrid
 port hybrid tagged vlan 20 30
 port hybrid untagged vlan 10
 undo shutdown
 quit`,"对端设备需明确哪些帧带标签，避免业务串网。"),e("hw-l2-3","批量口配置","`interface range` 用于批量接入口初始化。",`interface range GigabitEthernet0/0/4 to GigabitEthernet0/0/24
 port link-type access
 port default vlan 10
 stp edged-port enable
 undo shutdown
 quit`,"批量下发前确认不包含上联 Trunk 口。")]},{id:"hw-l3",title:"VLAN 接口、静态/默认路由",items:[e("hw-svi","Vlanif 作网关","三层交换机上为每个需网关的 VLAN 建 `interface Vlanif <id>`。",`interface Vlanif10
 description GW-VLAN10
 ip address 192.168.10.1 255.255.255.0
 quit`,"Vlanif 需先有二层 VLAN 且口中放通。"),e("hw-route","静态与默认","`ip route-static` 后接目的、掩码、下一跳。",`ip route-static 0.0.0.0 0.0.0.0 192.168.0.1
ip route-static 10.0.0.0 255.255.0.0 10.1.0.2`),e("hw-l3-3","接口三层口（Routed Port）","交换机物理口切三层，直接配 IP 与对端路由器互联。",`interface GigabitEthernet0/0/48
 undo portswitch
 ip address 10.0.0.1 255.255.255.252
 undo shutdown
 quit`,"切三层后该口不再参与二层 VLAN 交换。")]},{id:"hw-stp-lacp",title:"STP 与链路聚合",items:[e("hw-stp-1","MSTP 模式与根桥优先级","园区常用 MSTP，核心设低优先级作根。",`stp mode mstp
stp region-configuration
 region-name CAMPUS
 instance 1 vlan 10 20 30
 active region-configuration
quit
stp instance 1 root primary`),e("hw-stp-2","接入口边缘与 BPDU 防护","终端接入口开启边缘，防误接交换机引起拓扑抖动。",`interface GigabitEthernet0/0/10
 stp edged-port enable
 stp bpdu-protection enable
 quit`,"上联 Trunk 不要开 edged-port。"),e("hw-lacp-1","Eth-Trunk + LACP","双上联口聚合提升带宽并冗余。",`interface Eth-Trunk 1
 mode lacp-static
 port link-type trunk
 port trunk allow-pass vlan 10 20 30
 quit
interface GigabitEthernet0/0/47
 eth-trunk 1
 quit
interface GigabitEthernet0/0/48
 eth-trunk 1
 quit`)]},{id:"hw-ospf",title:"OSPFv2 宣告（简）",items:[e("hw-ospf-1","单区域 0 宣告直连接口网段","`ospf` 下 `area` 与 `network` 用反掩码/通配。",`ospf 1 router-id 1.1.1.1
 area 0.0.0.0
  network 192.168.10.0 0.0.0.255
 quit
 quit`,"通配=反掩码：/24 对应 0.0.0.255。"),e("hw-ospf-2","接口开 OSPF（部分平台）","有些平台支持在接口下直接使能 OSPF，便于精确控制。",`interface Vlanif10
 ospf enable 1 area 0.0.0.0
 quit`),e("hw-ospf-3","被动接口（不建邻居仅宣告）","接终端网段可设为 silent，避免无效邻接；本工具在「OSPF·被动接口」中收集后生成。",`ospf 1 router-id 1.1.1.1
 silent-interface Vlanif10
 area 0
  network 192.168.10.0 0.0.0.255
 quit
 quit`)]},{id:"hw-bgp-ipv6",title:"BGP / IPv6（基础）",items:[e("hw-bgp-1","iBGP/eBGP 邻居 + 单网段宣告","与 命令下「BGP 基础」一致：`ipv4-family` 下 `network` 与 `peer ... enable`。",`bgp 65001
 router-id 1.1.1.1
 peer 10.0.0.2 as-number 65002
 ipv4-family unicast
  network 192.168.10.0 255.255.255.0
  peer 10.0.0.2 enable
 quit
 quit`),e("hw-ipv6-1","全局 IPv6 + Vlanif 地址 + 缺省","先 `ipv6` 再接口下 `ipv6 enable` 与 `ipv6 address`；默认路由 `:: 0` 写法与文挡一致。",`ipv6
interface Vlanif10
 ipv6 enable
 ipv6 address 2001:db8:10::1/64
 quit
ipv6 route-static :: 0 2001:db8:10::2`)]},{id:"hw-dhcp",title:"DHCP 与中继",items:[e("hw-dhcp-1","交换机本地 DHCP 池","小网可直接由三层交换机发地址。",`dhcp enable
ip pool vlan10
 gateway-list 192.168.10.1
 network 192.168.10.0 mask 255.255.255.0
 dns-list 223.5.5.5 114.114.114.114
 excluded-ip-address 192.168.10.1 192.168.10.30
 lease day 1
 quit
interface Vlanif10
 dhcp select global
 undo shutdown
 quit`),e("hw-dhcp-2","DHCP Relay","服务器不在本 VLAN 时，开启中继到 DHCP 服务器。",`dhcp enable
interface Vlanif20
 dhcp select relay
 dhcp relay server-ip 192.168.99.10
 undo shutdown
 quit`)]},{id:"hw-nat-acl",title:"ACL、Easy-IP、安全区域（USG 思路）",items:[{id:"hw-nat-1",title:"Easy-IP 出公网（示例）",description:"在出口所在安全区域做源 NAT/策略。型号 USG/AR 行命令有差异，此处为结构示意。",code:`nat-policy
 rule name to-internet
  source-zone trust
  destination-zone untrust
  action source-nat easy-ip
`,tips:"防火墙要同时有 zone、安全策略、路由；与拓扑中 FW 配置结构一致。"},e("hw-acl-1","ACL 允许业务网访问服务器","通过 ACL 控制源/目的网段与协议端口。",`acl number 3001
 rule 5 permit tcp source 192.168.10.0 0.0.0.255 destination 10.10.10.10 0 destination-port eq 443
 rule 10 deny ip
 quit`,"ACL 应按命中顺序从小到大写 rule 编号。")]},{id:"hw-vrrp",title:"VRRP 网关冗余（Vlanif）",items:[e("hw-vrrp-1","双核心上同一 VRRP 组","同一 VRID、同一虚拟 IP，优先级高者为主；虚拟 IP 与接口 IP 须同网段（华为文档常见写法）。",`interface Vlanif10
 ip address 192.168.10.2 255.255.255.0
 vrrp vrid 10 virtual-ip 192.168.10.1
 vrrp vrid 10 priority 120
 vrrp vrid 10 preempt-mode timer delay 5
 quit`,"备机同 VRID 设较低 priority；`display vrrp brief` 看主备。"),e("hw-vrrp-2","与上行联动（track 思路）","上行口 down 时降低优先级，触发切换（具体 track 关键字随平台）。",`interface Vlanif10
 vrrp vrid 10 track interface GigabitEthernet0/0/48 reduced 30
 quit`,"不同型号 track 语法不同，以 HedEx/Info 为准。")]},{id:"hw-bgp",title:"BGP 入门（出口/小型数据中心）",items:[e("hw-bgp-1","eBGP 邻居与宣告","AS 号不同为 eBGP；宣告本端前缀给运营商。",`bgp 65001
 router-id 1.1.1.1
 peer 203.0.113.1 as-number 65000
 ipv4-family unicast
  network 192.168.0.0 255.255.0.0
  peer 203.0.113.1 enable
 quit`,"需保证 `network` 前缀在 IGP/静态中已存在且掩码一致；否则不进表。"),e("hw-bgp-2","常用查看","看邻居状态与收发表。",`display bgp peer
display bgp routing-table
display bgp error`)]},{id:"hw-ipv6",title:"IPv6 基础（双栈）",items:[e("hw-ipv6-1","接口使能 IPv6 与地址","园区逐步双栈时，网关 Vlanif 同时配 v4/v6。",`interface Vlanif10
 ipv6 enable
 ipv6 address 2001:db8:10::1/64
 quit
ipv6 route-static :: 0 2001:db8:0:1::2`,"注意防火墙/ACL 对 ICMPv6/ND 的放行。")]},{id:"hw-ops",title:"NTP / Syslog / SNMP / LLDP",items:[e("hw-ntp-1","NTP 客户端","全网时间一致，日志与证书才可信。",`ntp-service unicast-server 192.168.99.1
clock timezone BJ add 08:00:00`),e("hw-syslog-1","信息中心发日志","发往日志服务器，便于集中审计。",`info-center loghost 192.168.99.20 facility local7
info-center source default channel loghost log level informational`,"与出口 ACL/管理网 ACL 放行 UDP 514（或 TLS syslog 视平台）。"),e("hw-snmp-1","SNMPv2c 只读（示例）","读 community 与 ACL 绑定源。",`snmp-agent
snmp-agent community read Public001 acl 2000
snmp-agent sys-info version v2c
snmp-agent trap enable
snmp-agent target-host trap hostname 192.168.99.20 securityname Public001
acl number 2000
 rule 5 permit source 192.168.99.0 0.0.0.255
 quit`,"生产建议 SNMPv3；此处为实验室/老网兼容写法。"),e("hw-lldp-1","LLDP 邻居发现","排障对端口、对型号极有用。",`lldp enable
display lldp neighbor brief`)]},{id:"hw-qos",title:"QoS：信任边界与简单队列",items:[e("hw-qos-1","接入口信任 DSCP","与上游标记一致时 trust；否则可 remark。",`interface GigabitEthernet0/0/10
 trust dscp
 quit`,"端到端策略要统一，否则「信任」会把错误标记当真。")]},{id:"hw-ipsec",title:"IPsec 站点 VPN（结构示意）",items:[e("hw-ipsec-1","IKE + IPsec 策略（示意）","两端感兴趣流、IKE 提议、IPsec 提议、安全策略需对称；AR/USG 命令树不同。",`ike proposal 1
 encryption-algorithm aes-128
 authentication-algorithm sha2-256
 dh group14
 quit
ipsec proposal 1
 esp authentication-algorithm sha2-256
 esp encryption-algorithm aes-128
 quit`,"NAT-T、本端/对端公网、路由、MTU/DF 为排障高频项；以对应型号「IPsec 配置指南」为准。")]},{id:"hw-mirror",title:"端口镜像（抓包）",items:[e("hw-mirror-1","本地镜像到观察口","把业务口流量镜像到接笔记本的口。",`observe-port 1 interface GigabitEthernet0/0/1
interface GigabitEthernet0/0/10
 port-mirroring to observe-port 1 inbound
 quit`,"镜像口不要再接环路；不同芯片镜像能力有上限。")]},{id:"hw-show",title:"常用查看（排障先跑）",items:[{id:"hw-disp-1",title:"display 系列（节选）",description:"排障时先看**接口/路由/邻接/OSPF/ARP/MAC/配置摘要**。`display this` 仅看当前视下图层。",code:`display version
display interface brief
display ip routing-table
display ospf peer brief
display bgp peer
display vrrp brief
display arp
display mac-address
display lldp neighbor brief
display cpu-usage
display memory
display logbuffer
display current-configuration
display saved-configuration
`,tips:"新平台有些命令改为 `show` 族或子视图不同，以设备 `?` 为准。"}]}]},{id:"h3c",name:"H3C",cli:"Comware (H3C)",sections:[{id:"h3-base",title:"基础与视图",items:[{id:"h3-sys",title:"system-view 与 save",description:"H3C 与华为命令体系接近。`return` 回用户视图可 `save force`（行为随版本而略有差异）。",code:`system-view
sysname H3C-Core
save force`,tips:"部分命令叫法不同：如 Comware 7/9 的显示命令前缀可能为 `display` 或 `show`（以版本为准）。"}]},{id:"h3-l2",title:"接口：Access / Trunk / 聚合",items:[e("h3-l2-1","二层口典型","`port link-type` 与 `port access vlan` / `port trunk permit vlan`；PVID 用 `port trunk pvid`。",`interface GigabitEthernet1/0/1
 port link-type access
 port access vlan 10
 quit
interface GigabitEthernet1/0/2
 port link-type trunk
 port trunk permit vlan 10 20
 port trunk pvid vlan 1
 quit`),e("h3-l2-2","Bridge-Aggregation (LACP)","Comware 聚合口典型结构。",`interface Bridge-Aggregation1
 link-aggregation mode dynamic
 port link-type trunk
 port trunk permit vlan 10 20 30
 quit
interface GigabitEthernet1/0/47
 port link-aggregation group 1
interface GigabitEthernet1/0/48
 port link-aggregation group 1`)]},{id:"h3-l3",title:"VLAN 接口、静态路由",items:[{id:"h3-svi",title:"interface Vlan-interface",description:"三层 IP 在 `interface Vlan-interface X` 上；静态路由 `ip route-static`。",code:`interface Vlan-interface10
 ip address 192.168.10.1 255.255.255.0
 quit
ip route-static 0.0.0.0 0.0.0.0 192.168.0.1`,tips:"本工具 H3C 生成器使用此类语法风格。"},e("h3-l3-2","Routed 口互联","三层口对接防火墙/路由器。",`interface GigabitEthernet1/0/49
 undo port link-mode
 ip address 10.0.0.2 255.255.255.252
 quit`)]},{id:"h3-ospf",title:"OSPF 与 DHCP",items:[e("h3-ospf-1","OSPF 宣告","Comware OSPF 结构。",`ospf 1 router-id 2.2.2.2
 area 0
  network 192.168.10.0 0.0.0.255
 quit
quit`),e("h3-ospf-2","silent-interface","用户侧 SVI 仅宣告、不建邻居时与 命令下「推荐安全命令段」一致。",`ospf 1 router-id 2.2.2.2
 silent-interface Vlan-interface10
 area 0
  network 192.168.10.0 0.0.0.255
 quit
 quit`),e("h3-dhcp-1","DHCP 服务器","小网常见本地池。",`dhcp enable
dhcp server ip-pool VLAN10
 network 192.168.10.0 mask 255.255.255.0
 gateway-list 192.168.10.1
 dns-list 223.5.5.5
 quit
interface Vlan-interface10
 dhcp server apply ip-pool VLAN10`)]},{id:"h3-vrrp",title:"VRRP（Vlan-interface）",items:[e("h3-vrrp-1","主网关","Comware 在三层接口下 `vrrp vrid virtual-ip`；priority 高为主。",`interface Vlan-interface10
 ip address 192.168.10.2 255.255.255.0
 vrrp vrid 10 virtual-ip 192.168.10.1
 vrrp vrid 10 priority 120
 vrrp vrid 10 preempt-mode
 quit`),e("h3-vrrp-2","查看","确认主备与抢占。",`display vrrp verbose
display vrrp interface Vlan-interface10`)]},{id:"h3-bgp",title:"BGP（简）",items:[e("h3-bgp-1","eBGP 邻居","与运营商对接时宣告本端网段。",`bgp 65001
 router-id 2.2.2.2
 peer 203.0.113.1 as-number 65000
 address-family ipv4 unicast
  network 192.168.0.0 255.255.0.0
  peer 203.0.113.1 enable
 quit`,"address-family 视图名随 Comware 版本略有差异。"),e("h3-ipv6-1","IPv6 缺省路由","全局 `ipv6` 后配 Vlan-interface 地址，与 命令下「IPv6（基础）」一致。",`ipv6
interface Vlan-interface10
 ipv6 address 2001:db8:10::1/64
 quit
ipv6 route-static :: 0 2001:db8:10::2`)]},{id:"h3-ops",title:"NTP / Syslog / SNMP / LLDP",items:[e("h3-ntp-1","NTP","指向可信 NTP 源，便于日志与证书时间一致。",`ntp-service unicast-server 192.168.99.1
clock protocol ntp`),e("h3-syslog-1","日志主机","将日志发往集中服务器。","info-center loghost 192.168.99.20 facility local7"),e("h3-snmp-1","SNMPv2c 只读（示意）","与 ACL 绑定源网段；生产优先 SNMPv3。",`snmp-agent
snmp-agent community read Public001 acl 2000
snmp-agent sys-info version v2c
snmp-agent trap enable
snmp-agent target-host trap address 192.168.99.20 securityname Public001`),e("h3-lldp-1","LLDP","开启后便于核对物理邻居与端口描述。",`lldp enable
display lldp neighbor-information list`)]},{id:"h3-show",title:"常用查看",items:[{id:"h3-disp",title:"display 常用",description:"与华为类似，Comware 用 `display` 家族查看运行状态与配置。",code:`display version
display interface brief
display ip routing-table
display arp
display ospf peer
display bgp peer
display vrrp verbose
display lldp neighbor-information list
display current-configuration
`,tips:"Comware 5/7/9 输出格式与命令有分支，以现场版本为准。"}]}]},{id:"cisco",name:"思科",cli:"IOS / IOS XE (Cisco)",sections:[{id:"cs-base",title:"模式与配置保存",items:[{id:"cs-modes",title:"用户 EXEC / 全局配置 / 接口模式",description:"`enable` 进特权；`configure terminal` 进全局。接口下 `interface ...`。`copy running-config startup-config` 保存。本工具按 IOS 类语法生成交换/路由。",code:`enable
configure terminal
hostname ISR-01
end
write memory`,tips:"IOL/模拟器上 `no shutdown` 常忘记导致接口 down。"}]},{id:"cs-sw",title:"交换机：Access、Trunk",items:[{id:"cs-sw-1",title:"switchport 模式与 VLAN",description:"`switchport mode access` + `switchport access vlan`；`mode trunk` + `trunk allowed vlan`；Native 用 `switchport trunk native vlan`。",code:`interface GigabitEthernet0/1
 switchport mode access
 switchport access vlan 10
 no shutdown
interface GigabitEthernet0/2
 switchport mode trunk
 switchport trunk allowed vlan 10,20,99
 switchport trunk native vlan 1
 no shutdown`,tips:"与拓扑中 Cisco 类端口一一对应；三层 SVI 为 `interface vlan 10` + `ip address`。Ruijie 多数命令与此接近。"},e("cs-sw-2","SVI 网关","三层交换机上 VLAN 接口。",`interface vlan 10
 ip address 192.168.10.1 255.255.255.0
 no shutdown
ip routing`),e("cs-sw-3","PortFast + BPDU Guard","终端口快速收敛与保护。",`interface range gi0/3-24
 spanning-tree portfast
 spanning-tree bpduguard enable`)]},{id:"cs-routing",title:"路由、OSPF",items:[{id:"cs-static",title:"ip route 与默认",description:"静态 `ip route 0.0.0.0 0.0.0.0 <next>`；OSPF `router ospf 1` + `network` + 反掩码（wildcard）。",code:`ip route 0.0.0.0 0.0.0.0 192.168.0.1
router ospf 1
 router-id 1.1.1.1
 network 10.0.0.0 0.0.0.3 area 0`,tips:"Cisco 的 OSPF network 用 wildcard，与华为/华三反掩码写法要换算一致。"},e("cs-routing-2","单臂路由（Router-on-a-stick）","路由器子接口承载多 VLAN。",`interface GigabitEthernet0/0
 no shutdown
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0`),e("cs-routing-3","HSRP 网关冗余","Cisco 常见网关冗余协议。",`interface vlan 10
 standby 10 ip 192.168.10.254
 standby 10 priority 110
 standby 10 preempt`,"另一台设备配置同组号更低优先级。"),e("cs-routing-4","OSPF passive-interface","用户侧 SVI 仅参与路由、不建邻居时，与 命令下推荐段一致（填完整接口名，如 Vlan10）。",`router ospf 1
 router-id 1.1.1.1
 passive-interface Vlan10
 network 192.168.10.0 0.0.0.255 area 0
exit`)]},{id:"cs-security",title:"ACL、NAT、DHCP",items:[e("cs-acl-1","扩展 ACL 示例","允许业务网访问 HTTPS，其余拒绝。",`ip access-list extended APP-ACL
 permit tcp 192.168.10.0 0.0.0.255 host 10.10.10.10 eq 443
 deny ip any any
interface vlan 10
 ip access-group APP-ACL in`),e("cs-nat-1","PAT 出公网","路由器常见 overload。",`access-list 1 permit 192.168.10.0 0.0.0.255
interface g0/0
 ip nat inside
interface g0/1
 ip nat outside
ip nat inside source list 1 interface g0/1 overload`),e("cs-dhcp-1","DHCP 池","IOS 上本地 DHCP。",`ip dhcp excluded-address 192.168.10.1 192.168.10.20
ip dhcp pool VLAN10
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 223.5.5.5`)]},{id:"cs-vrrp",title:"VRRP（与 HSRP 二选一）",items:[e("cs-vrrp-1","SVI 上 VRRP","IOS 在三层接口下 `vrrp <group> ip <virtual-ip>`；需平台支持 VRRP。",`interface vlan 10
 ip address 192.168.10.2 255.255.255.0
 vrrp 10 ip 192.168.10.1
 vrrp 10 priority 110
 vrrp 10 preempt
 no shutdown`,"与 HSRP 不要叠在同一 SVI 混用；对端设备须同为 VRRP。"),e("cs-vrrp-2","查看","确认主备、抢占与接口状态。",`show vrrp brief
show vrrp interface vlan 10`)]},{id:"cs-bgp",title:"BGP（简）",items:[e("cs-bgp-1","eBGP 邻居与宣告","与 命令下「BGP 基础」及本工具生成器一致：`address-family ipv4 unicast` 下 `network` + `neighbor ... activate`。",`router bgp 65001
 router-id 1.1.1.1
 neighbor 203.0.113.1 remote-as 65000
 address-family ipv4 unicast
  network 192.168.0.0 mask 255.255.0.0
  neighbor 203.0.113.1 activate
 exit-address-family
exit`,"部分旧 IOS 可省略 `unicast` 或改用 `!` 分隔；以现场 `?` 为准。"),e("cs-ipv6-1","双栈与默认路由","先 `ipv6 unicast-routing` 与 SVI 地址，再 `ipv6 route ::/0`。",`ipv6 unicast-routing
interface Vlan10
 ipv6 address 2001:db8:10::1/64
exit
ipv6 route ::/0 2001:db8:10::2`)]},{id:"cs-ops",title:"NTP / Syslog / SNMP / LLDP",items:[e("cs-ntp-1","NTP","与全网时间基准同步。",`ntp server 192.168.99.1 prefer
clock timezone CST 8`),e("cs-log-1","Syslog","将 trap 发往日志服务器。",`logging host 192.168.99.20
logging trap informational`),e("cs-snmp-1","SNMPv2c 只读（示意）","最小示例；生产建议 SNMPv3 + ACL 限制源。","snmp-server community Public001 RO"),e("cs-lldp-1","LLDP","全局开启后用 show 查看邻居。",`lldp run
show lldp neighbors`)]},{id:"cs-span",title:"SPAN 端口镜像",items:[e("cs-span-1","本地会话","把源口双向流量复制到接笔记本的目的口。",`monitor session 1 source interface GigabitEthernet0/1 both
monitor session 1 destination interface GigabitEthernet0/24`,"不同平台 session 数量与芯片限制不同。")]},{id:"cs-show",title:"常用 show（节选）",items:[{id:"cs-sh",title:"show 排障流",description:"IOS 上 `show` 为主：`interface`、`ip route`、`ip ospf neighbor` 等。",code:`show version
show ip interface brief
show ip route
show ip ospf neighbor
show ip bgp summary
show vrrp brief
show lldp neighbors
show ip arp
show running-config
`,tips:"NX-OS/ASA 等命令树不同，勿混用本页作为唯一依据。"}]}]},{id:"ruijie",name:"锐捷",cli:"RGOS (Ruijie)",sections:[{id:"rj-base",title:"模式、保存与权限",items:[{id:"rj-1",title:"与 Cisco IOS 的相似性",description:"锐捷交换机/路由器多数系列（如 RGOS）命令与 IOS 类高度相似：`enable`、`configure terminal`、`interface`、`show`。本页按常见写法整理，具体以该型号配置指南为准。",code:`enable
configure terminal
hostname RG-Core01
end
write memory`,tips:"命令不识别时用 `?` 逐级查看；堆叠、VSU、MLAG 等见官方「虚拟化/堆叠」专章。"},e("rj-priv","enable 密码与线路（示意）","远程维护常用 VTY 登录与超时。",`enable secret MyEnablePwd
line vty 0 4
 login local
 transport input ssh
 exec-timeout 10 0`,"生产应配 SSH 密钥/AAA，此处仅结构示意。")]},{id:"rj-vlan-l2",title:"VLAN、Access / Trunk",items:[e("rj-vlan-1","创建 VLAN 并命名","二层交换机上先建 VLAN，再划到端口。",`vlan 10
 name OFFICE
vlan 20
 name SERVER
exit`),e("rj-l2-1","Access 口","终端、AP、打印机等接入口。",`interface GigabitEthernet0/10
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
 no shutdown`),e("rj-l2-2","Trunk 与 Native","上联或交换机互联；`allowed` 列表按现网裁剪。",`interface GigabitEthernet0/1
 switchport mode trunk
 switchport trunk allowed vlan 10,20,99
 switchport trunk native vlan 99
 no shutdown`,"不要把上联误配成 access；Native VLAN 两端必须一致。")]},{id:"rj-l3",title:"三层：SVI、路由口、静态路由",items:[e("rj-l3-1","SVI 作网关","三层交换机开启 `ip routing` 后，VLAN 接口可配网关 IP。",`ip routing
interface vlan 10
 ip address 192.168.10.1 255.255.255.0
 no shutdown
interface vlan 20
 ip address 192.168.20.1 255.255.255.0
 no shutdown`),e("rj-l3-2","三层物理口（路由口）","与防火墙/出口路由器点对点互联。",`interface GigabitEthernet0/48
 no switchport
 ip address 10.0.0.1 255.255.255.252
 no shutdown`,"部分老命令为 `no switchport` 或 `port hybrid` 切三层，以机型为准。"),e("rj-l3-3","默认路由与明细静态","出口或指向核心。",`ip route 0.0.0.0 0.0.0.0 192.168.0.1
ip route 10.0.0.0 255.255.0.0 192.168.254.2`)]},{id:"rj-stp-lacp",title:"STP / RSTP 与链路聚合",items:[e("rj-stp-1","RSTP 与接入口保护","园区常用 RSTP；终端口开 portfast + bpduguard。",`spanning-tree mode rapid-pvst
! 或 spanning-tree mode rstp（视版本）
interface range GigabitEthernet0/5-24
 spanning-tree portfast
 spanning-tree bpduguard enable`,"上联 Trunk 不要 portfast。"),e("rj-lacp-1","LACP（Port-channel，IOS 类）","双上联到核心，提高带宽与冗余。",`interface range GigabitEthernet0/47-48
 channel-group 1 mode active
 no shutdown
interface Port-channel1
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30`),e("rj-lacp-2","AggregatePort 写法（部分型号）","若不支持 `channel-group`，常见为 AggregatePort + port-group。",`interface AggregatePort 1
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30
interface GigabitEthernet0/47
 port-group 1
interface GigabitEthernet0/48
 port-group 1`,"与 Port-channel 二选一，同一设备不要混用两套聚合模型。")]},{id:"rj-ospf",title:"OSPFv2",items:[e("rj-ospf-1","单区域 0 宣告","wildcard 与思科一致：/24 为 0.0.0.255。",`router ospf 1
 router-id 3.3.3.3
 network 192.168.10.0 0.0.0.255 area 0
 network 192.168.20.0 0.0.0.255 area 0`),e("rj-ospf-2","被动接口（仅宣告不建邻）","接用户的 SVI 可 passive，减少无效 Hello。",`router ospf 1
 passive-interface vlan 10`)]},{id:"rj-dhcp",title:"DHCP 服务器与中继",items:[e("rj-dhcp-1","本地地址池","小网由交换机或网关设备发地址。",`ip dhcp excluded-address 192.168.10.1 192.168.10.30
ip dhcp pool VLAN10
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 223.5.5.5`),e("rj-dhcp-2","DHCP Relay（ip helper）","DHCP 服务器在其它网段时，在网关 SVI 上指向服务器。",`interface vlan 20
 ip helper-address 192.168.99.10`,"需保证到 DHCP 服务器的路由与服务器上作用域/中继策略一致。")]},{id:"rj-acl-nat",title:"ACL 与 NAT（路由器/出口）",items:[e("rj-acl-1","扩展 ACL 示例","在 SVI 或三层口 inbound 调用。",`ip access-list extended WEB-ONLY
 permit tcp 192.168.10.0 0.0.0.255 host 10.10.10.10 eq 443
 deny ip any any
interface vlan 10
 ip access-group WEB-ONLY in`),e("rj-nat-1","PAT 过载出公网","内网列表 + outside 口 overload。",`access-list 10 permit 192.168.0.0 0.0.255.255
interface GigabitEthernet0/0
 ip nat inside
interface GigabitEthernet0/1
 ip nat outside
ip nat inside source list 10 interface GigabitEthernet0/1 overload`)]},{id:"rj-redund",title:"网关冗余：HSRP 与 VRRP",items:[e("rj-hsrp-1","HSRP（与思科 standby 族一致）","双核心各配同组虚拟 IP。",`interface vlan 10
 standby 10 ip 192.168.10.1
 standby 10 priority 110
 standby 10 preempt`,"另一台用同组号、更低 priority。"),e("rj-vrrp-1","VRRP（SVI）","需平台支持 VRRP；与 HSRP 勿混在同一接口。",`interface vlan 10
 ip address 192.168.10.2 255.255.255.0
 vrrp 10 ip 192.168.10.1
 vrrp 10 priority 110
 vrrp 10 preempt
 no shutdown`)]},{id:"rj-bgp",title:"BGP（出口简例）",items:[e("rj-bgp-1","eBGP 邻居与宣告","与运营商对接时宣告本端前缀（示意）。",`router bgp 65001
 bgp router-id 3.3.3.3
 neighbor 203.0.113.1 remote-as 65000
 !
 address-family ipv4
  network 192.168.0.0 mask 255.255.0.0
 exit-address-family`,"须保证 network 前缀在路由表中且掩码一致。")]},{id:"rj-ops",title:"NTP、Syslog、SNMP、LLDP、镜像",items:[e("rj-ntp-1","NTP","全网时间一致。",`ntp server 192.168.99.1 prefer
clock timezone CST 8`),e("rj-log-1","Syslog","将 trap 发往日志服务器，级别可按需收紧。",`logging host 192.168.99.20
logging trap informational`,"与 ACL 放行日志端口配合。"),e("rj-snmp-1","SNMP（示意）","生产建议 v3 + 源限制。","snmp-server community Public001 RO"),e("rj-lldp-1","LLDP","开启邻居发现，核对线缆与对端端口。",`lldp run
show lldp neighbors`),e("rj-span-1","端口镜像（SPAN，IOS 类）","源口流量复制到接分析仪的口。",`monitor session 1 source interface GigabitEthernet0/10 both
monitor session 1 destination interface GigabitEthernet0/2`,"不同芯片 session 数量上限不同。")]},{id:"rj-mstp",title:"MSTP 多实例生成树",items:[e("rj-mstp-1","MSTP 配置（IOS 风格）","将不同 VLAN 映射到不同实例，实现负载分担；两台核心互为主备。",`spanning-tree mode mst
spanning-tree mst configuration
 instance 1 vlan 10 20
 instance 2 vlan 30 40
exit
spanning-tree mst 1 root primary
spanning-tree mst 2 root secondary
! 另一台核心：
spanning-tree mst 1 root secondary
spanning-tree mst 2 root primary`,"revision-level 与 region-name 两端须一致，否则不在同一域。")]},{id:"rj-show",title:"常用 show（排障）",items:[e("rj-show-1","接口、VLAN、聚合","先看物理与逻辑状态。",`show version
show ip interface brief
show interfaces status
show vlan
show etherchannel summary
show spanning-tree`),e("rj-show-2","路由与协议","确认网关冗余与动态路由邻居。",`show ip route
show ip ospf neighbor
show ip bgp summary
show standby
show vrrp brief`),e("rj-show-3","配置与硬件","保存配置与资源占用。",`show running-config
show startup-config
show processes cpu
show memory`)]}]},{id:"zte",name:"中兴",cli:"ZXR10 (ZTE)",sections:[{id:"zt-base",title:"视图、保存与命名",items:[{id:"zt-1",title:"configure terminal 与接口命名",description:"ZXR10 多系列采用类 IOS 配置树；三层接口常为 `interface vlan <id>`，物理口形如 `gei-0/1/1`、`xgei-0/6/1` 等。与拓扑端口名一致时可逐条对照。",code:`configure terminal
hostname ZTE-Core01
end
write`,tips:"59 系列、99 系列、M6000 等在聚合、QoS、分段命令上会有差异，以下以「通用类 IOS 风格」为主，现场以 `?` 与版本说明书为准。"},e("zt-base-2","用户与线路（示意）","远程登录前完成用户、线路与超时。",`username admin password Zxr10Pwd
line console 0
 exec-timeout 5 0
line vty 0 4
 login local
 transport input ssh`,"生产环境应使用强密码策略、AAA、ACL 限制源地址。")]},{id:"zt-vlan",title:"VLAN 规划",items:[e("zt-vlan-1","批量创建 VLAN","先规划 VLAN ID，再划到端口。",`vlan 10,20,99
vlan 10
 name OFFICE
vlan 20
 name SERVER`,"部分版本用 `vlan batch` 或 `vlan database`，以设备为准。")]},{id:"zt-l2",title:"二层：Access、Trunk、聚合",items:[{id:"zt-l2-1",title:"switchport 类配置",description:"Access/Trunk 与思科概念一致：`switchport access vlan`、`switchport trunk vlan`（或 `allowed` 类关键字，视版本）。",code:`interface gei-0/1/1
 switchport mode access
 switchport access vlan 10
 no shutdown
interface gei-0/1/2
 switchport mode trunk
 switchport trunk vlan 10,20,99
 no shutdown`,tips:"与工具内 ZTE 生成逻辑对齐；不支持某参数时改查该型号二层配置章节。"},e("zt-l2-2","静态链路聚合（LACP 示意）","不同子系列可能为 `smartgroup` / `lacp` / `port-channel`，以下为常见 channel-group 写法。",`interface smartgroup1
  ! 或 interface port-channel1（视型号）
 lacp mode 802.3ad
 switchport mode trunk
 switchport trunk vlan 10,20
interface gei-0/1/47
 channel-group 1
interface gei-0/1/48
 channel-group 1`,"若提示接口类型错误，在对应系列文档中查找聚合接口名（如 smartgroup、Eth-Trunk 类名）。"),e("zt-l2-3","接入口描述与速率","运维排障时 description 非常有用。",`interface gei-0/1/10
 description TO-FLOOR3-AP01
 switchport mode access
 switchport access vlan 30
 no shutdown`)]},{id:"zt-stp",title:"STP / RSTP 与 BPDU 保护",items:[e("zt-stp-1","RSTP 与根桥（示意）","园区网常用快速生成树；核心设较低 bridge-priority。",`spanning-tree mode rstp
spanning-tree vlan 1-4094 priority 4096`,"具体 mode 关键字可能是 `rapid-pvst` 或 `rstp`，以版本为准。"),e("zt-stp-2","边缘口与 BPDU 防护","终端口开 edge，防误接小交换机。",`interface gei-0/1/10
 spanning-tree portfast
 spanning-tree bpduguard enable`,"上联 Trunk 勿开 portfast。")]},{id:"zt-l3",title:"三层：VLAN 接口、路由口、静态路由",items:[{id:"zt-rt",title:"SVI 与默认路由",description:"三层交换或路由设备上，`interface vlan` 作网关；`ip route` 写默认或明细。",code:`ip routing
interface vlan 10
 ip address 192.168.10.1 255.255.255.0
 no shutdown
interface vlan 20
 ip address 192.168.20.1 255.255.255.0
 no shutdown
ip route 0.0.0.0 0.0.0.0 192.168.0.1`,tips:"若 `ip routing` 无效，可能为纯二层设备或需 license，以型号为准。"},e("zt-l3-routed","三层物理口互联","与出口设备点对点。",`interface gei-0/2/1
 no switchport
 ip address 10.0.0.1 255.255.255.252
 no shutdown`),e("zt-l3-static","明细静态路由","指向其它园区网段或 VPN 内网。","ip route 10.10.0.0 255.255.0.0 192.168.254.2")]},{id:"zt-ospf",title:"OSPFv2",items:[e("zt-ospf-1","单区域 0 宣告","wildcard 与思科相同写法。",`router ospf 1
 router-id 5.5.5.5
 network 192.168.10.0 0.0.0.255 area 0
 network 192.168.20.0 0.0.0.255 area 0`),e("zt-ospf-2","被动接口","仅下连终端的 SVI 可 passive，减少邻居震荡。",`router ospf 1
 passive-interface vlan 10`)]},{id:"zt-dhcp",title:"DHCP 服务器与中继",items:[e("zt-dhcp-1","本地 DHCP 池","网关设备上为业务 VLAN 分配地址。",`ip dhcp excluded-address 192.168.10.1 192.168.10.40
ip dhcp pool POOL-V10
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 223.5.5.5`),e("zt-dhcp-2","DHCP Relay","在网关接口上指向集中 DHCP 服务器。",`interface vlan 20
 ip helper-address 192.168.99.10`,"服务器上需有对应作用域或根据 giaddr 选池。")]},{id:"zt-acl-nat",title:"ACL 与 NAT",items:[e("zt-acl-1","扩展 ACL 与调用","控制源/目的与端口。",`ip access-list extended TO-DMZ
 permit tcp 192.168.10.0 0.0.0.255 host 172.16.1.10 eq 443
 deny ip any any
interface vlan 10
 ip access-group TO-DMZ in`),e("zt-nat-1","源 NAT（PAT）示意","内网访问公网常用 overload。",`access-list 20 permit 192.168.0.0 0.0.255.255
interface gei-0/1/1
 ip nat inside
interface gei-0/1/2
 ip nat outside
ip nat inside source list 20 interface gei-0/1/2 overload`)]},{id:"zt-vrrp",title:"VRRP 网关冗余",items:[e("zt-vrrp-1","双机虚拟网关","与华为/H3C 互通须同协议、同 VRID、同虚拟 IP。",`interface vlan 10
 ip address 192.168.10.2 255.255.255.0
 vrrp 10 ip 192.168.10.1
 vrrp 10 priority 120
 vrrp 10 preempt
 no shutdown`,"部分版本为 `vrrp 10 ipv4 192.168.10.1` 等变体，以 HedEx 为准。"),e("zt-vrrp-2","查看 VRRP","确认主备、抢占与接口状态。",`show vrrp brief
show vrrp interface vlan 10`)]},{id:"zt-bgp",title:"BGP（出口简例）",items:[e("zt-bgp-1","eBGP 邻居与宣告","与 命令下「BGP 基础」一致：邻居 + `network … mask`（本工具按此生成，无 address-family）。",`router bgp 65001
 router-id 5.5.5.5
 neighbor 203.0.113.1 remote-as 65000
 network 192.168.0.0 mask 255.255.0.0
exit`,"`network` 前缀须已在路由表；若版本要求地址族视图以 HedEx 为准。")]},{id:"zt-ipv6",title:"IPv6 双栈（示意）",items:[e("zt-ipv6-1","接口地址与默认路由","与生成器及思科类写法对齐：`ipv6 unicast-routing` + `interface vlan` + `ipv6 route ::/0`。",`ipv6 unicast-routing
interface vlan 10
 ipv6 address 2001:db8:10::1/64
exit
ipv6 route ::/0 2001:db8:0:1::2`,"具体 `ipv6 route` 语法随版本略有差异。")]},{id:"zt-ops",title:"NTP、Syslog、SNMP、LLDP",items:[e("zt-ntp-1","NTP 客户端","全网时间一致，便于审计与故障关联。","ntp server 192.168.99.1"),e("zt-log-1","日志主机","集中收集设备日志。","logging host 192.168.99.20","具体 facility/severity 以版本为准。"),e("zt-snmp-1","SNMP 只读 community","示意；视图名与 ACL 以机型文档为准。","snmp-server community Public001 view AllView ro"),e("zt-snmp-2","SNMPv3 用户（结构示意）","生产推荐 v3：认证+加密。","snmp-server user NMSUser v3 auth sha AuthPwd priv aes128 PrivPwd","与 NMS 上用户、安全级别、引擎 ID 需一致。"),e("zt-lldp-1","LLDP 邻居发现","排障核对物理连接与对端设备。",`lldp enable
show lldp neighbors
show lldp configuration`)]},{id:"zt-qos",title:"QoS：信任 DSCP（示意）",items:[e("zt-qos-1","接入口信任 DSCP","与上游标记策略一致时使用；否则在边界 remark。",`interface gei-0/1/10
 mls qos trust dscp`,"关键字可能是 `qos trust dscp` 等，以 QoS 配置指南为准。")]},{id:"zt-mirror",title:"端口镜像（示意）",items:[e("zt-mirror-1","本地 SPAN 会话","将源口流量镜像到接 PC 的口做抓包。",`monitor session 1 source interface gei-0/1/10 both
monitor session 1 destination interface gei-0/1/2`,"高端平台可能用 `mirror` / `observe` 族命令，与芯片能力相关。")]},{id:"zt-ipsec",title:"IPsec 站点 VPN（结构示意）",items:[e("zt-ipsec-1","IKE 提议与策略框架","两端感兴趣流、IKE、IPsec 提议、隧道接口、路由应对称。",`crypto isakmp policy 10
 encryption aes-256
 authentication pre-share
 group 14
crypto isakmp key MyPsk address 198.51.100.2`,"完整站点 VPN 还涉及 transform-set、map、crypto map 应用到 outside 口等，请按型号 IPsec 配置向导展开。")]},{id:"zt-mstp",title:"MSTP 多实例生成树",items:[e("zt-mstp-1","MSTP 配置（ZXR10 类 IOS 风格）","两台核心对不同实例互为主备，实现 VLAN 流量负载分担。",`spanning-tree mode mst
spanning-tree mst configuration
 name CAMPUS
 revision 1
 instance 1 vlan 10 20
 instance 2 vlan 30 40
exit
spanning-tree mst 1 root primary
spanning-tree mst 2 root secondary`,"中兴不同系列（59/99/M6000）MST 命令细节有差异，以目标版本 CLI 指南为准。")]},{id:"zt-nat",title:"NAT（出口路由器/防火墙）",items:[e("zt-nat-1","动态 PAT 过载（类 IOS）","内网访问公网经 outside 口地址伪装，适用于 ZXR10 路由器系列。",`access-list 10 permit 192.168.0.0 0.0.255.255
interface GigabitEthernet0/0
 ip nat outside
interface GigabitEthernet0/1
 ip nat inside
ip nat inside source list 10 interface GigabitEthernet0/0 overload`,"中兴防火墙（NGFW）使用安全域 + NAT 策略配置方式，与路由器差异较大，以 ZXSEC 配置指南为准。"),e("zt-nat-2","静态一对一映射","将内部服务器映射到固定公网 IP，供外网访问。",`ip nat inside source static 192.168.10.100 203.0.113.10
interface GigabitEthernet0/0
 ip nat outside
interface GigabitEthernet0/1
 ip nat inside`)]},{id:"zt-aaa",title:"AAA / RADIUS / TACACS+",items:[e("zt-aaa-1","RADIUS 认证（类 IOS）","将 VTY/Console 登录鉴权交给 RADIUS 服务器。",`aaa new-model
radius-server host 192.168.99.10 auth-port 1812 acct-port 1813 key RadKey123
aaa authentication login default group radius local
aaa authorization exec default group radius local
line vty 0 4
 login authentication default`,"关键字随 ZXR10 版本可能不同，以版本 AAA 配置指南为准。"),e("zt-aaa-2","TACACS+ 认证","运维审计场景常用 TACACS+，命令授权与记账分离。",`tacacs-server host 192.168.99.20 key TacKey456
aaa authentication login default group tacacs+ local
aaa authorization commands 15 default group tacacs+ local
aaa accounting exec default start-stop group tacacs+`)]},{id:"zt-show",title:"常用 show（排障）",items:[e("zt-show-1","系统与接口","先看版本、物理与 VLAN、聚合状态。",`show version
show interface brief
show ip interface brief
show vlan
show lacp internal`),e("zt-show-2","二层与生成树","MAC、生成树根桥与阻塞口。",`show mac-address-table
show spanning-tree
show spanning-tree root`),e("zt-show-3","三层与协议","路由表与动态协议、网关冗余。",`show ip route
show ip ospf neighbor
show ip bgp summary
show vrrp brief
show arp`),e("zt-show-4","配置与日志","核对当前/启动配置与近期日志。",`show running-config
show startup-config
show logging`)]}]}],re={class:"man-top"},oe={class:"man-top-inner"},le={class:"man-top-brand"},pe={class:"man-top-logo"},ce={class:"man-top-right"},de={class:"man-search-box"},ue={key:0,class:"man-search-count"},me=["title"],he={key:0,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2",width:"18",height:"18"},ve={key:1,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2",width:"18",height:"18"},ge={class:"man-layout"},fe={class:"man-aside"},we={class:"man-aside-section"},be={class:"man-vendor-list"},ye=["onClick"],Pe={class:"man-vbtn-body"},ke={class:"man-vbtn-name"},Se={class:"man-vbtn-cli"},Ae={class:"man-vbtn-count"},Ce={key:0,class:"man-aside-section man-aside-nav"},Ve={class:"man-sec-nav"},_e=["onClick"],Ie={class:"man-sec-navbtn-text"},Le={class:"man-sec-navbtn-count"},Ne={class:"man-main"},Te={class:"man-content-head"},Ee={class:"man-content-brand"},Re={class:"man-content-name"},ze={class:"man-content-cli"},Ge={class:"man-content-actions"},xe={class:"man-item-total"},qe={key:0,class:"man-empty"},De={class:"man-empty-title"},Oe={class:"man-sections"},je=["id"],Me={class:"man-sec-head"},He={class:"man-sec-title"},Be={class:"man-sec-badge"},Fe={class:"man-item-title"},Ue={class:"man-item-body"},Ze={class:"man-block"},Xe={class:"man-desc-text"},$e={class:"man-block"},Ke={class:"man-code-wrap"},Qe={class:"man-code-top"},We=["onClick"],Ye={class:"man-code"},Je={class:"man-block man-block--last"},et={class:"man-tips-text"},tt="同厂商不同型号、不同软件版本下，命令关键字与视图可能与本页示例不同。上机前请在设备上逐条用联机「?」核对，并以厂商官方手册与现网基线为准。",it=Z({__name:"DeviceCommandManualPage",setup(R){var G;const A=Q(),{theme:y,toggle:C}=se(),m=T(((G=_[0])==null?void 0:G.id)??""),g=T([]),p=T(""),f=S(()=>_.find(n=>n.id===m.value)??_[0]),I=S(()=>{var i,h;const n=p.value.trim().toLowerCase();return n?(((h=f.value)==null?void 0:h.sections)??[]).map(w=>({...w,items:w.items.filter(k=>k.title.toLowerCase().includes(n)||k.description.toLowerCase().includes(n)||k.code.toLowerCase().includes(n))})).filter(w=>w.items.length>0):((i=f.value)==null?void 0:i.sections)??[]}),L=S(()=>I.value.reduce((n,i)=>n+i.items.length,0)),P=S(()=>I.value.flatMap(n=>n.items.map(i=>i.id))),z=S(()=>P.value.length>0&&P.value.every(n=>g.value.includes(n)));function H(){g.value=z.value?[]:[...P.value]}O(m,()=>{g.value=[],p.value=""}),O(p,n=>{n.trim()&&ie(()=>{g.value=[...P.value]})});function B(){window.history.length>1?A.back():A.push("/projects")}async function F(n){try{await ne(n),M.success("已复制到剪贴板")}catch(i){M.error((i==null?void 0:i.message)||"复制失败，请手动选中复制")}}function U(n){const i=document.getElementById(`sec-${m.value}-${n}`);i&&i.scrollIntoView({behavior:"smooth",block:"start"})}return(n,i)=>{var x,q;const h=E("el-icon"),w=E("el-collapse-item"),k=E("el-collapse");return r(),o("div",{class:j(["man-page",`theme-${d(y)}`])},[i[19]||(i[19]=t("div",{class:"man-grid","aria-hidden":"true"},null,-1)),i[20]||(i[20]=t("div",{class:"man-orb1"},null,-1)),i[21]||(i[21]=t("div",{class:"man-orb2"},null,-1)),t("header",re,[t("div",oe,[t("button",{type:"button",class:"man-icon-btn",onClick:B,title:"返回"},[u(h,null,{default:v(()=>[u(d(W))]),_:1})]),t("div",le,[t("div",pe,[u(h,{size:20},{default:v(()=>[u(d(Y))]),_:1})]),i[4]||(i[4]=t("div",null,[t("h1",{class:"man-title"},"网络设备配置手册"),t("p",{class:"man-subtitle"},"华为 · H3C · 思科 · 锐捷 · 中兴  |  配置说明 · 命令示例 · 注意")],-1))]),t("div",ce,[t("div",de,[u(h,{class:"man-search-ico"},{default:v(()=>[u(d(J))]),_:1}),X(t("input",{"onUpdate:modelValue":i[0]||(i[0]=s=>p.value=s),type:"text",class:"man-search",placeholder:"搜索命令、关键词…",spellcheck:"false"},null,512),[[$,p.value]]),p.value?(r(),o("span",ue,a(L.value)+" 条",1)):N("",!0)]),t("button",{type:"button",class:"man-icon-btn",onClick:i[1]||(i[1]=(...s)=>d(C)&&d(C)(...s)),title:d(y)==="dark"?"切换浅色":"切换深色"},[d(y)==="dark"?(r(),o("svg",he,[...i[5]||(i[5]=[K('<circle cx="12" cy="12" r="5" data-v-ce2f5d08></circle><line x1="12" y1="1" x2="12" y2="3" data-v-ce2f5d08></line><line x1="12" y1="21" x2="12" y2="23" data-v-ce2f5d08></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" data-v-ce2f5d08></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" data-v-ce2f5d08></line><line x1="1" y1="12" x2="3" y2="12" data-v-ce2f5d08></line><line x1="21" y1="12" x2="23" y2="12" data-v-ce2f5d08></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" data-v-ce2f5d08></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" data-v-ce2f5d08></line>',9)])])):(r(),o("svg",ve,[...i[6]||(i[6]=[t("path",{d:"M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"},null,-1)])]))],8,me)])])]),i[22]||(i[22]=t("div",{class:"man-notice",role:"note"},[t("div",{class:"man-notice-inner"},[t("span",{class:"man-notice-ico"},"⚠️"),t("span",null,[c("命令随"),t("strong",null,"软件版本、硬件型号、许可特性"),c("而变化。上机前务必在目标设备用联机「?」核对，并以"),t("strong",null,"厂商官方手册"),c("及现网基线为准。本页为速查辅助，不构成工程交付依据。")])])],-1)),t("div",ge,[t("aside",fe,[t("div",we,[i[8]||(i[8]=t("div",{class:"man-aside-hd"},"厂商",-1)),t("nav",be,[(r(!0),o(b,null,V(d(_),s=>(r(),o("button",{key:s.id,type:"button",class:j(["man-vbtn",{"man-vbtn--on":s.id===m.value}]),onClick:l=>m.value=s.id},[i[7]||(i[7]=t("span",{class:"man-vbtn-dot"},null,-1)),t("span",Pe,[t("span",ke,a(s.name),1),t("span",Se,a(s.cli),1)]),t("span",Ae,a(s.sections.reduce((l,D)=>l+D.items.length,0)),1)],10,ye))),128))])]),!p.value&&f.value?(r(),o("div",Ce,[i[10]||(i[10]=t("div",{class:"man-aside-hd"},"章节",-1)),t("nav",Ve,[(r(!0),o(b,null,V(f.value.sections,s=>(r(),o("button",{key:s.id,type:"button",class:"man-sec-navbtn",onClick:l=>U(s.id)},[i[9]||(i[9]=t("span",{class:"man-sec-navbtn-dot"},null,-1)),t("span",Ie,a(s.title),1),t("span",Le,a(s.items.length),1)],8,_e))),128))])])):N("",!0)]),t("main",Ne,[t("div",Te,[t("div",Ee,[t("h2",Re,a((x=f.value)==null?void 0:x.name),1),t("span",ze,a((q=f.value)==null?void 0:q.cli),1)]),t("div",Ge,[t("span",xe,[i[11]||(i[11]=c(" 共 ",-1)),t("strong",null,a(p.value?L.value:P.value.length),1),c(" "+a(p.value?" 条匹配":" 条命令"),1)]),t("button",{type:"button",class:"man-action-btn",onClick:H},a(z.value?"全部收起":"全部展开"),1)])]),p.value&&L.value===0?(r(),o("div",qe,[t("p",De,"未找到「"+a(p.value)+"」",1),i[12]||(i[12]=t("p",{class:"man-empty-desc"},"换个关键词试试，或切换厂商后再搜",-1)),t("button",{class:"man-action-btn",onClick:i[2]||(i[2]=s=>p.value="")},"清空搜索")])):N("",!0),t("div",Oe,[(r(!0),o(b,null,V(I.value,s=>(r(),o("section",{id:`sec-${m.value}-${s.id}`,key:s.id,class:"man-sec"},[t("div",Me,[t("h3",He,a(s.title),1),t("span",Be,a(s.items.length),1)]),u(k,{modelValue:g.value,"onUpdate:modelValue":i[3]||(i[3]=l=>g.value=l),class:"man-collapse"},{default:v(()=>[(r(!0),o(b,null,V(s.items,l=>(r(),ee(w,{key:l.id,name:l.id,class:"man-item"},{title:v(()=>[t("span",Fe,[i[13]||(i[13]=t("span",{class:"man-item-dot"},null,-1)),c(" "+a(l.title),1)])]),default:v(()=>[t("div",Ue,[t("div",Ze,[i[14]||(i[14]=t("div",{class:"man-block-label"},[t("span",{class:"man-label-bar man-label-bar--blue"}),c(" 配置说明 ")],-1)),t("p",Xe,a(l.description),1)]),t("div",$e,[i[17]||(i[17]=t("div",{class:"man-block-label"},[t("span",{class:"man-label-bar man-label-bar--green"}),c(" 命令示例 ")],-1)),t("div",Ke,[t("div",Qe,[i[16]||(i[16]=t("span",{class:"man-code-tag"},"CLI",-1)),t("button",{type:"button",class:"man-copy-btn",onClick:D=>F(l.code),title:"复制命令"},[u(h,null,{default:v(()=>[u(d(te))]),_:1}),i[15]||(i[15]=c(" 复制 ",-1))],8,We)]),t("pre",Ye,[t("code",null,a(l.code),1)])])]),t("div",Je,[i[18]||(i[18]=t("div",{class:"man-block-label"},[t("span",{class:"man-label-bar man-label-bar--amber"}),c(" 注意 ")],-1)),t("p",et,[l.tips?(r(),o(b,{key:0},[c(a(l.tips),1)],64)):(r(),o(b,{key:1},[c(a(tt))],64))])])])]),_:2},1032,["name"]))),128))]),_:2},1032,["modelValue"])],8,je))),128))])])])],2)}}}),ot=ae(it,[["__scopeId","data-v-ce2f5d08"]]);export{ot as default};
