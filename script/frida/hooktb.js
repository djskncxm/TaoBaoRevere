function zhuabao() {
	Java.perform(function() {
		var SwitchConfig = Java.use('mtopsdk.mtop.global.SwitchConfig');
		SwitchConfig.isGlobalSpdySslSwitchOpen.overload().implementation = function() {
			return false;
		}
	});
}
zhuabao()
