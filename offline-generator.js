/* 离线配置生成器：替代原站 POST /api/v1/commands/workbench-generate */
(function () {
  function arr(v) { return Array.isArray(v) ? v.filter(Boolean) : []; }
  function s(v) { return v == null ? '' : String(v); }

  function gen(cfg) {
    cfg = cfg || {};
    var vendor = s(cfg.vendor || 'Huawei');
    var L = [];
    var sections = [];
    var warnings = [];
    function line(x) { L.push(x); }
    function head(title) { line(''); line('! ===== ' + title + ' ====='); }
    function flush(id, title, start) {
      if (L.length > start) sections.push({ id: id, title: title, script: L.slice(start, L.length).join('\n') });
    }

    var nameOf = { Huawei: 'VRP', Cisco: 'IOS-XE', H3C: 'Comware', Ruijie: 'RGOS', ZTE: 'ZXROS' };
    line('# 设备配置生成器（离线副本）');
    line('# 厂商: ' + vendor + ' / ' + (nameOf[vendor] || '通用'));
    line('# 主机名: ' + s(cfg.hostname));
    line('# 生成时间: ' + new Date().toISOString());
    line('# 说明: 离线生成的参考配置，请在设备现场核对型号与版本后使用。');

    // 基础系统
    var st = L.length;
    head('基础系统');
    var host = s(cfg.hostname || 'Device').trim();
    if (vendor === 'Cisco') {
      line('configure terminal');
      line('hostname ' + host);
      if (cfg.domainName) line('ip domain-name ' + cfg.domainName);
      if (cfg.timezone) {
        var tz = s(cfg.timezone).replace(/[^0-9:+\-A-Za-z]/g, '');
        var m = /([+-]?\d{1,2}):?(\d{2})/.exec(s(cfg.timezone));
        if (m) line('clock timezone TZ ' + (m[1].charAt(0) === '-' ? '-' : '') + Math.abs(parseInt(m[1], 10)) + ' ' + m[2]);
        else line('clock timezone ' + (tz || 'CST') + ' 8');
      }
    } else {
      line('system-view');
      line('sysname ' + host);
      if (cfg.domainName) line('domain ' + cfg.domainName);
      if (cfg.timezone) line('clock timezone ' + s(cfg.timezone).replace(/\s+/g, '-'));
    }
    if (cfg.loginBanner) {
      var b = s(cfg.loginBanner).replace(/\n/g, ' ');
      if (vendor === 'Cisco') line('banner motd # ' + b + ' #');
      else line('header login information "' + b + '"');
    }
    flush('basic', '基础系统', st);

    // 认证与远程访问
    st = L.length;
    head('认证与远程访问');
    var cr = cfg.credentials || {};
    if (cr.username) {
      var pw = s(cr.password || '');
      if (vendor === 'Cisco') {
        line('username ' + cr.username + ' privilege ' + s(cr.privilegeLevel || 15) + ' secret 0 ' + pw);
        if (cr.enableSecret) line('enable secret 0 ' + cr.enableSecret);
      } else {
        line('local-user ' + cr.username + ' password irreversible-cipher ' + pw);
        line('local-user ' + cr.username + ' privilege level ' + s(cr.privilegeLevel || 15));
        line('local-user ' + cr.username + ' service-type ssh telnet terminal');
        if (cr.enableSecret) line('set authentication password cipher ' + cr.enableSecret);
      }
    }
    if (cfg.ssh && cfg.ssh.enabled) {
      if (vendor === 'Cisco') {
        line('ip domain-name ' + s(cfg.domainName || 'local.domain'));
        line('crypto key generate rsa modulus 2048');
        line('line vty 0 ' + s((cfg.vty || {}).lines || 15));
        line(' transport input ssh');
        line(' login local');
      } else {
        line('stelnet server enable');
        line('ssh user ' + s(cr.username || 'admin') + ' service-type stelnet');
        line('ssh user ' + s(cr.username || 'admin') + ' authentication-type password');
        line('user-interface vty 0 ' + s((cfg.vty || {}).lines || 15));
        line(' authentication-mode aaa');
        line(' protocol inbound ssh');
      }
    } else if (cfg.telnet && cfg.telnet.enabled) {
      if (vendor === 'Cisco') {
        line('line vty 0 ' + s((cfg.vty || {}).lines || 15));
        line(' transport input telnet');
        line(' login local');
      } else {
        line('telnet server enable');
        line('user-interface vty 0 ' + s((cfg.vty || {}).lines || 15));
        line(' authentication-mode aaa');
      }
    }
    if ((cfg.vty || {}).timeout) {
      if (vendor === 'Cisco') line('exec-timeout ' + cfg.vty.timeout + ' 0');
      else line('idle-timeout ' + cfg.vty.timeout + ' 0');
    }
    if (cr.consolePassword) {
      if (vendor === 'Cisco') { line('line console 0'); line('password ' + cr.consolePassword); line('login'); }
      else line('set authentication password cipher ' + cr.consolePassword);
    }
    if ((cfg.console || {}).timeout) {
      if (vendor === 'Cisco') line('exec-timeout ' + cfg.console.timeout + ' 0');
      else line('user-interface console 0\n idle-timeout ' + cfg.console.timeout + ' 0');
    }
    if (cfg.radius && cfg.radius.enabled) {
      arr(cfg.radius.servers).forEach(function (ip) {
        if (vendor === 'Cisco') line('radius server ' + ip + '\n address ipv4 ' + ip + ' auth-port ' + s(cfg.radius.authPort || 1812) + ' acct-port ' + s(cfg.radius.acctPort || 1813) + '\n key ' + s(cfg.radius.key || ''));
        else line('radius-server template ' + s(cfg.radius.templateName || 'radius') + '\n radius-server authentication ' + ip + ' ' + s(cfg.radius.authPort || 1812) + '\n radius-server shared-key cipher ' + s(cfg.radius.key || ''));
      });
    }
    if (cfg.tacacs && cfg.tacacs.enabled) {
      arr(cfg.tacacs.servers).forEach(function (ip) {
        if (vendor === 'Cisco') line('tacacs server ' + ip + '\n address ipv4 ' + ip + '\n key ' + s(cfg.tacacs.key || ''));
        else line('hwtacacs-server template ' + s(cfg.tacacs.templateName || 'tacacs') + '\n hwtacacs-server authentication ' + ip + '\n hwtacacs-server shared-key cipher ' + s(cfg.tacacs.key || ''));
      });
    }
    flush('auth', '认证与远程访问', st);

    // 管理服务
    st = L.length;
    head('管理服务');
    var ntp = cfg.ntp || {};
    arr(ntp.servers).forEach(function (ip) {
      if (vendor === 'Cisco') line('ntp server ' + ip);
      else line('ntp-service unicast-server ' + ip);
    });
    if (ntp.sourceInterface && vendor !== 'Cisco') line('ntp-service source-interface ' + ntp.sourceInterface);
    if (cfg.snmp && cfg.snmp.enabled) {
      if (vendor === 'Cisco') {
        line('snmp-server community ' + s(cfg.snmp.readCommunity || 'public') + ' RO');
        if (cfg.snmp.writeCommunity) line('snmp-server community ' + cfg.snmp.writeCommunity + ' RW');
      } else {
        line('snmp-agent community read cipher ' + s(cfg.snmp.readCommunity || 'public'));
        if (cfg.snmp.writeCommunity) line('snmp-agent community write cipher ' + cfg.snmp.writeCommunity);
      }
      if (cfg.snmp.contact) line('snmp-server contact ' + cfg.snmp.contact);
      if (cfg.snmp.location) line('snmp-server location ' + cfg.snmp.location);
      arr(cfg.snmp.trapHosts).forEach(function (ip) { line((vendor === 'Cisco' ? 'snmp-server host ' : 'snmp-agent target-host trap address udp-domain ') + ip + ' public'); });
    }
    if (cfg.syslog && cfg.syslog.hosts && cfg.syslog.hosts.length) {
      arr(cfg.syslog.hosts).forEach(function (ip) {
        if (vendor === 'Cisco') line('logging host ' + ip);
        else line('info-center loghost ' + ip);
      });
      if (cfg.syslog.level) line(vendor === 'Cisco' ? 'logging trap ' + cfg.syslog.level : 'info-center loghost level ' + cfg.syslog.level);
    }
    if (cfg.lldp && cfg.lldp.enabled) {
      if (vendor === 'Cisco') line('lldp run');
      else line('lldp enable');
    }
    arr(cfg.loopbacks).forEach(function (lp, i) {
      var n = lp.name || ('LoopBack' + i);
      if (vendor === 'Cisco') {
        line('interface Loopback' + i);
        line(' ip address ' + lp.ipAddress + ' ' + s(lp.subnetMask || '255.255.255.255'));
      } else {
        line('interface loopback ' + i);
        line(' ip address ' + lp.ipAddress + ' ' + s(lp.subnetMask || '255.255.255.255'));
      }
      line(' description ' + s(lp.description || n));
      line('exit');
    });
    flush('management', '管理服务', st);

    // 二层交换
    st = L.length;
    head('二层交换');
    arr(cfg.vlans).forEach(function (v) {
      var id = v.id != null ? v.id : v.vlanId;
      if (id == null) return;
      if (vendor === 'Cisco') {
        line('vlan ' + id);
        if (v.name) line(' name ' + v.name);
      } else {
        line('vlan ' + id);
        if (v.name) line(' name ' + v.name.replace(/\s+/g, '_'));
      }
      line('exit');
    });
    arr(cfg.vlanInterfaces).forEach(function (vi) {
      var id = vi.id != null ? vi.id : vi.vlanId;
      if (id == null) return;
      if (vendor === 'Cisco') line('interface Vlan' + id);
      else line('interface Vlanif ' + id);
      if (vi.ipAddress) line(' ip address ' + vi.ipAddress + ' ' + s(vi.subnetMask || '255.255.255.0'));
      if (vi.description) line(' description ' + vi.description);
      arr(vi.relayServers).forEach(function (ip) { line(' helper-address ' + ip); });
      line('exit');
    });
    if (cfg.spanningTree && cfg.spanningTree.enabled) {
      var stp = cfg.spanningTree;
      if (vendor === 'Cisco') {
        line('spanning-tree mode ' + s(stp.mode || 'rstp').toLowerCase());
        if (stp.priority) line('spanning-tree vlan 1 priority ' + stp.priority);
        if (stp.rootRole === 'root') line('spanning-tree vlan ' + s(stp.rootVlans || '1') + ' root primary');
      } else {
        line('stp enable');
        line('stp mode ' + s(stp.mode || 'rstp').toLowerCase());
        if (stp.priority) line('stp priority ' + stp.priority);
        if (stp.rootRole === 'root') line('stp root primary');
      }
    }
    flush('layer2', '二层交换', st);

    // 接口与聚合口
    st = L.length;
    head('接口与聚合口');
    arr(cfg.portChannels).forEach(function (pc) {
      if (vendor === 'Cisco') line('interface Port-channel' + pc.id);
      else if (vendor === 'H3C') line('interface Bridge-Aggregation ' + pc.id);
      else line('interface Eth-Trunk ' + pc.id);
      if (pc.description) line(' description ' + pc.description);
      if (String(pc.type) === 'Access' && pc.accessVlan) line(vendor === 'Cisco' ? ' switchport access vlan ' + pc.accessVlan : ' port default vlan ' + pc.accessVlan);
      if (String(pc.type) === 'Trunk' && pc.allowedVlans && pc.allowedVlans.length) {
        if (vendor === 'Cisco') line(' switchport trunk allowed vlan ' + pc.allowedVlans.join(','));
        else line(' port trunk allow-pass vlan ' + pc.allowedVlans.join(' '));
      }
      line('exit');
    });
    arr(cfg.ports).forEach(function (p) {
      if (!p.name) return;
      var pt = s(p.type || 'Access');
      if (vendor === 'Cisco') line('interface ' + p.name);
      else line('interface ' + p.name);
      if (p.description) line(' description ' + p.description);
      if (p.enabled === false) line(' shutdown');
      if (p.channelGroup) {
        if (vendor === 'Cisco') line(' channel-group ' + p.channelGroup + ' mode ' + s(p.channelMode || 'active'));
        else line(' eth-trunk ' + p.channelGroup);
      } else if (pt === 'Access') {
        if (p.accessVlan) line(vendor === 'Cisco' ? ' switchport mode access\n switchport access vlan ' + p.accessVlan : ' port link-type access\n port default vlan ' + p.accessVlan);
      } else if (pt === 'Trunk') {
        if (vendor === 'Cisco') {
          line(' switchport mode trunk');
          if (p.allowedVlans && p.allowedVlans.length) line(' switchport trunk allowed vlan ' + p.allowedVlans.join(','));
          if (p.nativeVlan) line(' switchport trunk native vlan ' + p.nativeVlan);
        } else {
          line(' port link-type trunk');
          if (p.allowedVlans && p.allowedVlans.length) line(' port trunk allow-pass vlan ' + p.allowedVlans.join(' '));
          if (p.nativeVlan) line(' port trunk pvid vlan ' + p.nativeVlan);
        }
      } else if (pt === 'Routed') {
        if (p.ipAddress) line(vendor === 'Cisco' ? ' no switchport\n ip address ' + p.ipAddress + ' ' + s(p.subnetMask || '255.255.255.0') : ' undo portswitch\n ip address ' + p.ipAddress + ' ' + s(p.subnetMask || '255.255.255.0'));
      }
      if (p.portSecurity && p.portSecurity.enabled) {
        if (vendor === 'Cisco') {
          line(' switchport port-security');
          line(' switchport port-security maximum ' + s(p.portSecurity.maxMac || 1));
          line(' switchport port-security violation ' + s(p.portSecurity.violation || 'shutdown').toLowerCase());
        } else {
          line(' port-security enable');
          line(' port-security max-mac-num ' + s(p.portSecurity.maxMac || 1));
        }
      }
      if (p.stormControl && p.stormControl.enabled) {
        if (vendor === 'Cisco') line(' storm-control broadcast level ' + s(p.stormControl.broadcastLevel || 10));
        else line(' storm-control broadcast level ' + s(p.stormControl.broadcastLevel || 10));
      }
      if (p.qos && p.qos.trustDscp) line(vendor === 'Cisco' ? ' mls qos trust dscp' : ' trust dscp');
      if (p.qos && p.qos.rateLimit) line(vendor === 'Cisco' ? ' srr-queue bandwidth limit ' + p.qos.rateLimit : ' qos lr cir ' + (p.qos.rateLimit * 1000));
      if (p.mirror && p.mirror.session) line(vendor === 'Cisco' ? ' monitor session ' + p.mirror.session + ' source interface ' + p.name + ' ' + s(p.mirror.direction || 'both') : ' observe-port ' + p.mirror.session);
      line('exit');
    });
    flush('interfaces', '接口与聚合口', st);

    // DHCP / ACL / NAT
    st = L.length;
    head('DHCP / ACL / NAT');
    arr(cfg.dhcpPools).forEach(function (d) {
      if (!d.name) return;
      if (vendor === 'Cisco') {
        line('ip dhcp pool ' + d.name);
        if (d.network) line(' network ' + d.network + ' ' + s(d.mask || '255.255.255.0'));
        if (d.gateway) line(' default-router ' + d.gateway);
        arr(d.dns).forEach(function (x) { line(' dns-server ' + x); });
        if (d.lease) line(' lease ' + d.lease + ' 0 0');
        line('exit');
      } else {
        line('dhcp enable');
        line('ip pool ' + d.name);
        if (d.network) line(' network ' + d.network + ' mask ' + s(d.mask || '255.255.255.0'));
        if (d.gateway) line(' gateway-list ' + d.gateway);
        arr(d.dns).forEach(function (x) { line(' dns-list ' + x); });
        if (d.lease) line(' lease day ' + d.lease);
        line('exit');
      }
    });
    if (cfg.dhcpSnooping && cfg.dhcpSnooping.enabled) {
      line(vendor === 'Cisco' ? 'ip dhcp snooping' : 'dhcp snooping enable');
      arr(cfg.dhcpSnooping.vlans).forEach(function (v) { line('dhcp snooping enable vlan ' + v); });
    }
    arr(cfg.acls).forEach(function (a) {
      if (!a) return;
      var nm = a.name || a.id || 'ACL';
      var rules = a.rules || [];
      if (vendor === 'Cisco') {
        if (a.type === 'extended' || (rules[0] && rules[0].protocol)) line('ip access-list extended ' + nm);
        else line('ip access-list standard ' + nm);
      } else line('acl number ' + s(a.id || 3000));
      arr(rules).forEach(function (r) {
        var act = r.action === 'deny' ? 'deny' : 'permit';
        if (vendor === 'Cisco') {
          line(' ' + act + ' ' + s(r.protocol || 'ip') + ' ' + s(r.source || 'any') + ' ' + s(r.destination || 'any'));
        } else {
          line(' rule ' + s(r.id || 5) + ' ' + act + ' ' + s(r.protocol || 'ip') + ' source ' + s(r.source || 'any'));
        }
      });
      line('exit');
    });
    if (cfg.nat) {
      arr(cfg.nat.static).forEach(function (n) {
        if (vendor === 'Cisco') line('ip nat inside source static ' + n.inside + ' ' + n.outside);
        else line('nat static global ' + n.outside + ' inside ' + n.inside);
      });
      var dyn = cfg.nat.dynamic;
      if (dyn && dyn.acl && dyn.pool) {
        if (vendor === 'Cisco') {
          line('ip nat pool ' + dyn.pool + ' ' + s(dyn.startIp) + ' ' + s(dyn.endIp) + ' netmask ' + s(dyn.mask || '255.255.255.0'));
          line('ip nat inside source list ' + dyn.acl + ' pool ' + dyn.pool);
        } else {
          line('nat address-group 1 ' + s(dyn.startIp) + ' ' + s(dyn.endIp));
          line('nat server global ' + s(dyn.startIp) + ' inside ' + s(dyn.endIp));
        }
      }
    }
    flush('services', 'DHCP / ACL / NAT', st);

    // 路由协议
    st = L.length;
    head('路由协议');
    arr(cfg.staticRoutes).forEach(function (r) {
      if (vendor === 'Cisco') line('ip route ' + r.network + ' ' + s(r.mask || '255.255.255.0') + ' ' + r.nextHop);
      else line('ip route-static ' + r.network + ' ' + s(r.mask || '255.255.255.0') + ' ' + r.nextHop);
    });
    if (cfg.defaultRoute && cfg.defaultRoute.nextHop) {
      if (vendor === 'Cisco') line('ip route 0.0.0.0 0.0.0.0 ' + cfg.defaultRoute.nextHop);
      else line('ip route-static 0.0.0.0 0.0.0.0 ' + cfg.defaultRoute.nextHop);
    }
    if (cfg.ospf && cfg.ospf.enabled) {
      var pid = cfg.ospf.processId || 1;
      if (vendor === 'Cisco') {
        line('router ospf ' + pid);
        if (cfg.ospf.routerId) line(' router-id ' + cfg.ospf.routerId);
        arr(cfg.ospf.networks).forEach(function (n) { line(' network ' + n.network + ' ' + s(n.wildcard || '0.0.0.255') + ' area ' + s(n.area || 0)); });
        arr(cfg.ospf.silentInterfaces).forEach(function (i) { line(' passive-interface ' + i); });
        line('exit');
      } else {
        line('ospf ' + pid + ' router-id ' + s(cfg.ospf.routerId || '1.1.1.1'));
        arr(cfg.ospf.networks).forEach(function (n) { line(' area ' + s(n.area || 0) + '\n  network ' + n.network + ' ' + s(n.wildcard || '0.0.0.255')); });
        line('exit');
      }
    }
    if (cfg.bgp && cfg.bgp.enabled) {
      if (vendor === 'Cisco') {
        line('router bgp ' + cfg.bgp.asNumber);
        if (cfg.bgp.routerId) line(' bgp router-id ' + cfg.bgp.routerId);
        arr(cfg.bgp.peers).forEach(function (p) { line(' neighbor ' + p.ip + ' remote-as ' + s(p.asNumber || cfg.bgp.asNumber)); });
        line('exit');
      } else {
        line('bgp ' + cfg.bgp.asNumber);
        if (cfg.bgp.routerId) line(' router-id ' + cfg.bgp.routerId);
        arr(cfg.bgp.peers).forEach(function (p) { line(' peer ' + p.ip + ' as-number ' + s(p.asNumber || cfg.bgp.asNumber)); });
        line('exit');
      }
    }
    if (cfg.gatewayRedundancy && cfg.gatewayRedundancy.enabled) {
      var g = cfg.gatewayRedundancy;
      if (vendor === 'Cisco') {
        line('interface ' + s(g.interface || 'Vlan1'));
        line(' standby ' + s(g.group || 1) + ' ip ' + g.virtualIp);
        line(' standby ' + s(g.group || 1) + ' priority ' + s(g.priority || 100));
        if (g.preempt) line(' standby ' + s(g.group || 1) + ' preempt');
        line('exit');
      } else {
        line('interface Vlanif ' + s(g.interface || '1'));
        line(' vrrp vrid ' + s(g.group || 1) + ' virtual-ip ' + g.virtualIp);
        line(' vrrp vrid ' + s(g.group || 1) + ' priority ' + s(g.priority || 100));
        if (g.preempt) line(' vrrp vrid ' + s(g.group || 1) + ' preempt-mode timer delay 0');
        line('exit');
      }
    }
    flush('routing', '路由协议', st);

    // 路由策略
    st = L.length;
    head('路由策略');
    arr(cfg.prefixLists).forEach(function (p) {
      if (vendor === 'Cisco') {
        line('ip prefix-list ' + p.name + ' seq ' + s(p.seq || 5) + ' ' + s(p.action || 'permit') + ' ' + s(p.prefix || '0.0.0.0/0'));
      } else {
        line('ip ip-prefix ' + p.name + ' index ' + s(p.seq || 5) + ' ' + s(p.action || 'permit') + ' ' + s(p.prefix || '0.0.0.0/0'));
      }
    });
    arr(cfg.routeMaps).forEach(function (r) {
      if (vendor === 'Cisco') {
        line('route-map ' + r.name + ' permit ' + s(r.seq || 10));
        if (r.matchPrefix) line(' match ip address prefix-list ' + r.matchPrefix);
        if (r.setNextHop) line(' set ip next-hop ' + r.setNextHop);
      } else {
        line('route-policy ' + r.name + ' permit node ' + s(r.seq || 10));
        if (r.matchPrefix) line(' if-match ip-prefix ' + r.matchPrefix);
        if (r.setNextHop) line(' apply ip-address next-hop ' + r.setNextHop);
      }
    });
    if (cfg.isis && cfg.isis.enabled) {
      if (vendor === 'Cisco') {
        line('router isis');
        line(' net ' + s(cfg.isis.net || '49.0001.0000.0000.0001.00'));
        line('exit');
      } else {
        line('isis ' + s(cfg.isis.processId || 1));
        line(' network-entity ' + s(cfg.isis.net || '49.0001.0000.0000.0001.00'));
        line('exit');
      }
    }
    flush('route_policy', '路由策略', st);

    // 安全加固
    st = L.length;
    head('安全加固');
    if (cfg.dot1x && cfg.dot1x.enabled) {
      line(vendor === 'Cisco' ? 'dot1x system-auth-control' : 'dot1x enable');
      arr(cfg.dot1x.interfaces).forEach(function (i) {
        if (vendor === 'Cisco') line('interface ' + i + '\n authentication host-mode multi-auth\n dot1x pae authenticator\nexit');
        else line('interface ' + i + '\n dot1x enable\nexit');
      });
    }
    if (cfg.dai && cfg.dai.enabled) {
      line(vendor === 'Cisco' ? 'ip arp inspection vlan ' + arr(cfg.dai.vlans).join(',') : 'arp anti-attack check user-bind enable');
      arr(cfg.dai.trustedPorts).forEach(function (i) { line(vendor === 'Cisco' ? 'interface ' + i + '\n ip arp inspection trust\nexit' : 'interface ' + i + '\n arp trusted\nexit'); });
    }
    if (cfg.ipsg && cfg.ipsg.enabled) {
      arr(cfg.ipsg.interfaces).forEach(function (i) { line(vendor === 'Cisco' ? 'interface ' + i + '\n ip verify source\nexit' : 'interface ' + i + '\n ip source check user-bind enable\nexit'); });
    }
    flush('security', '安全加固', st);

    // QoS 与高级特性
    st = L.length;
    head('QoS 与高级特性');
    arr(cfg.qosPolicies).forEach(function (q) {
      if (!q.name) return;
      if (vendor === 'Cisco') {
        line('class-map match-any ' + (q.className || q.name + '-class'));
        if (q.dscp) line(' match ip dscp ' + q.dscp);
        line('policy-map ' + q.name);
        line(' class ' + (q.className || q.name + '-class'));
        if (q.bandwidth) line('  bandwidth ' + q.bandwidth);
        if (q.police) line('  police ' + q.police);
      } else {
        line('traffic classifier ' + (q.className || q.name + '-class'));
        if (q.dscp) line(' if-match dscp ' + q.dscp);
        line('traffic behavior ' + q.name);
        if (q.bandwidth) line(' car cir ' + (q.bandwidth * 1000));
        line('traffic policy ' + q.name);
        line(' classifier ' + (q.className || q.name + '-class') + ' behavior ' + q.name);
      }
    });
    flush('advanced', 'QoS 与高级特性', st);

    if (!host) warnings.push('未填写主机名，已使用默认值 Device。');
    if (!cfg.credentials || !cfg.credentials.username) warnings.push('未配置本地用户名，远程登录可能需要补充账号。');
    warnings.push('离线生成的配置为参考模板，命令兼容性请以目标设备实际型号与系统版本为准。');

    var script = L.join('\n');
    return { script: script, sections: sections, warnings: warnings };
  }

  window.__NETOPS_GENERATE_CONFIG__ = gen;
})();
