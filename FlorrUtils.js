(function (_Scratch) {
    const {ArgumentType, BlockType, Cast, translate, extensions, runtime, vm} = _Scratch;

    // --- 设置多语言翻译 ---
    translate.setup({
        zh: {
            'extensionName': 'Florr工具箱',
            // 花瓣数据积木
            'petalBlock': '预加载花瓣 [INDEX] 的 [FIELD]',
            'setPetalBlock': '设置预加载花瓣 [INDEX] 的 [FIELD] 为 [VALUE]',
            'fieldX': 'x 坐标', 'fieldY': 'y 坐标', 'fieldCD': '冷却时间',
            'fieldHealth': '花瓣血量', 'fieldType': '花瓣类型', 'fieldRarity': '花瓣稀有度',
            // 花瓣槽位积木
            'slotBlock': '花瓣槽位 [INDEX] 的 [FIELD]',
            'setSlotBlock': '设置花瓣槽位 [INDEX] 的 [FIELD] 为 [VALUE]',
            'slotFieldX': '花瓣x坐标', 'slotFieldY': '花瓣y坐标',
            'slotFieldSX': '槽位x坐标', 'slotFieldSY': '槽位y坐标',
            // 生物生成积木
            'mobBlock': '生物生成 [INDEX] 的 [FIELD]',
            'setMobBlock': '设置生物生成 [INDEX] 的 [FIELD] 为 [VALUE]',
            'mobFieldX': 'x 坐标', 'mobFieldY': 'y 坐标',
            'mobFieldType': '生物类型', 'mobFieldRarity': '生物稀有度',
            'mobFieldHealth': '生命值', 'mobFieldMaxHealth': '最大生命值',
            'mobFieldDirection': '方向',
            // 稀有度积木
            'valueOfRarity': '稀有度 [RARITY] 的数值',
            'rarityOfValue': '数值 [NUMBER] 对应的稀有度',
            // 颜色积木
            'colorBlock': '颜色 [COLOR_NAME]',
            // 逻辑积木
            'ternaryBlock': '[CONDITION] ? [TRUE_VALUE] : [FALSE_VALUE]',
            'stringToBoolean': '[TEXT]',
            // 数学积木
            'mapBlock': '将 [VALUE] 从 [FROM_MIN]~[FROM_MAX] 映射到 [TO_MIN]~[TO_MAX]',
            'distanceBlock': '点 ([X1], [Y1]) 到 ([X2], [Y2]) 的距离',
            'clampBlock': '限制 [VALUE] 在 [MIN]~[MAX] 之间',
            'circleCollisionBlock': '圆 ([X1], [Y1], [R1]) 与圆 ([X2], [Y2], [R2]) 是否碰撞'
        },
        en: {
            'extensionName': 'Florr Utils',
            // Petal data blocks
            'petalBlock': '[FIELD] of preloaded petal [INDEX]',
            'setPetalBlock': 'set [FIELD] of preloaded petal [INDEX] to [VALUE]',
            'fieldX': 'x', 'fieldY': 'y', 'fieldCD': 'cooldown',
            'fieldHealth': 'health', 'fieldType': 'type', 'fieldRarity': 'rarity',
            // Slot blocks
            'slotBlock': '[FIELD] of petal slot [INDEX]',
            'setSlotBlock': 'set [FIELD] of petal slot [INDEX] to [VALUE]',
            'slotFieldX': 'petal x', 'slotFieldY': 'petal y',
            'slotFieldSX': 'slot x', 'slotFieldSY': 'slot y',
            // Mob blocks
            'mobBlock': '[FIELD] of mob spawn [INDEX]',
            'setMobBlock': 'set [FIELD] of mob spawn [INDEX] to [VALUE]',
            'mobFieldX': 'x', 'mobFieldY': 'y',
            'mobFieldType': 'type', 'mobFieldRarity': 'rarity',
            'mobFieldHealth': 'health', 'mobFieldMaxHealth': 'max health',
            'mobFieldDirection': 'direction',
            // Rarity blocks
            'valueOfRarity': 'value of rarity [RARITY]',
            'rarityOfValue': 'rarity of value [NUMBER]',
            // Color block
            'colorBlock': 'color [COLOR_NAME]',
            // Logic blocks
            'ternaryBlock': '[CONDITION] ? [TRUE_VALUE] : [FALSE_VALUE]',
            'stringToBoolean': '[TEXT]',
            // Math blocks
            'mapBlock': 'map [VALUE] from [FROM_MIN]~[FROM_MAX] to [TO_MIN]~[TO_MAX]',
            'distanceBlock': 'distance from ([X1], [Y1]) to ([X2], [Y2])',
            'clampBlock': 'clamp [VALUE] between [MIN] and [MAX]',
            'circleCollisionBlock': 'circle ([X1], [Y1], [R1]) collides with ([X2], [Y2], [R2])'
        }
    });

    // --- 定义扩展的主类 ---
    class MyExtension {
        constructor (_runtime) {
            this._runtime = _runtime;
            // 列表名称
            this.petalListName = '预加载花瓣';
            this.slotListName = '花瓣槽位';
            this.mobListName = '生物生成';

            // --- 颜色映射表 ---
            this.colorMap = {
                'common': '#7EEF6D',
                'unusual': '#FFE65D',
                'rare': '#4d52e3',
                'epic': '#861FDE',
                'legendary': '#DE1F1F',
                'mythic': '#1fdbde',
                'ultra': '#ff2b75',
                'super': '#2bffa3',
                'eternal': '#eeeeee',
                'unique': '#555555',
                'generic': '#FFE763',
                'health': '#66ff66',
                'damage': '#ff6666',
                'armor': '#666666',
                'duration': '#6666ff',
                'heal': '#ff94c9',
                'poison': '#ce76db',
                'lightning': '#36ffe7',
                'mana': '#42e3f5',
                'danger': '#ff3333',
                'reflection': '#999999',
                'psionic': '#c7a138',
                'undead': '#83b05d'
            };

            this.zhToEnMap = {
                '普通': 'common', '罕见': 'unusual', '稀有': 'rare',
                '史诗': 'epic', '传奇': 'legendary', '神话': 'mythic',
                '究极': 'ultra', '超级': 'super', '永恒': 'eternal',
                '唯一': 'unique', '通用': 'generic',
                '生命': 'health', '伤害': 'damage', '护甲': 'armor',
                '持续': 'duration', '治疗': 'heal', '剧毒': 'poison',
                '闪电': 'lightning', '魔法': 'mana', '危险': 'danger',
                '反射': 'reflection', '灵能链接': 'psionic', '死亡延缓': 'undead'
            };
        }

        getInfo () {

            // --- 积木1：获取预加载花瓣字段 ---
            const petalBlock = {
                opcode: 'getPetalField',
                blockType: BlockType.REPORTER,
                text: translate({id: 'petalBlock'}),
                arguments: {
                    INDEX: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    FIELD: { type: ArgumentType.STRING, menu: 'petalFieldMenu' }
                }
            };

            // --- 积木2：设置预加载花瓣字段 ---
            const setPetalBlock = {
                opcode: 'setPetalField',
                blockType: BlockType.COMMAND,
                text: translate({id: 'setPetalBlock'}),
                arguments: {
                    INDEX: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    FIELD: { type: ArgumentType.STRING, menu: 'petalFieldMenu' },
                    VALUE: { type: ArgumentType.STRING, defaultValue: '' }
                }
            };

            // --- 积木3：获取花瓣槽位字段 ---
            const slotBlock = {
                opcode: 'getSlotField',
                blockType: BlockType.REPORTER,
                text: translate({id: 'slotBlock'}),
                arguments: {
                    INDEX: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    FIELD: { type: ArgumentType.STRING, menu: 'slotFieldMenu' }
                }
            };

            // --- 积木4：设置花瓣槽位字段 ---
            const setSlotBlock = {
                opcode: 'setSlotField',
                blockType: BlockType.COMMAND,
                text: translate({id: 'setSlotBlock'}),
                arguments: {
                    INDEX: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    FIELD: { type: ArgumentType.STRING, menu: 'slotFieldMenu' },
                    VALUE: { type: ArgumentType.STRING, defaultValue: '' }
                }
            };

            // --- 积木5：获取生物生成字段 ---
            const mobBlock = {
                opcode: 'getMobField',
                blockType: BlockType.REPORTER,
                text: translate({id: 'mobBlock'}),
                arguments: {
                    INDEX: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    FIELD: { type: ArgumentType.STRING, menu: 'mobFieldMenu' }
                }
            };

            // --- 积木6：设置生物生成字段 ---
            const setMobBlock = {
                opcode: 'setMobField',
                blockType: BlockType.COMMAND,
                text: translate({id: 'setMobBlock'}),
                arguments: {
                    INDEX: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    FIELD: { type: ArgumentType.STRING, menu: 'mobFieldMenu' },
                    VALUE: { type: ArgumentType.STRING, defaultValue: '' }
                }
            };

            // --- 积木7：稀有度名称 → 数值 ---
            const valueOfRarityBlock = {
                opcode: 'getValueFromRarity',
                blockType: BlockType.REPORTER,
                text: translate({id: 'valueOfRarity'}),
                arguments: {
                    RARITY: { type: ArgumentType.STRING, menu: 'rarityMenu', defaultValue: '0' }
                }
            };

            // --- 积木8：数值 → 稀有度名称 ---
            const rarityOfValueBlock = {
                opcode: 'getRarityFromValue',
                blockType: BlockType.REPORTER,
                text: translate({id: 'rarityOfValue'}),
                arguments: {
                    NUMBER: { type: ArgumentType.NUMBER, defaultValue: 0 }
                }
            };

            // --- 积木9：获取颜色 ---
            const colorBlock = {
                opcode: 'getColor',
                blockType: BlockType.REPORTER,
                text: translate({id: 'colorBlock'}),
                arguments: {
                    COLOR_NAME: { type: ArgumentType.STRING, menu: 'colorMenu', defaultValue: 'common' }
                }
            };

            // --- 积木10：三元运算符 ---
            const ternaryBlock = {
                opcode: 'ternary',
                blockType: BlockType.REPORTER,
                text: translate({id: 'ternaryBlock'}),
                arguments: {
                    CONDITION: { type: ArgumentType.BOOLEAN, defaultValue: true },
                    TRUE_VALUE: { type: ArgumentType.STRING, defaultValue: '' },
                    FALSE_VALUE: { type: ArgumentType.STRING, defaultValue: '' }
                }
            };

            // --- 积木11：字符串转布尔值 ---
            const stringToBooleanBlock = {
                opcode: 'stringToBoolean',
                blockType: BlockType.BOOLEAN,
                text: translate({id: 'stringToBoolean'}),
                arguments: {
                    TEXT: { type: ArgumentType.STRING, defaultValue: 'false' }
                }
            };

            // --- 积木12：线性映射 ---
            const mapBlock = {
                opcode: 'mapValue',
                blockType: BlockType.REPORTER,
                text: translate({id: 'mapBlock'}),
                arguments: {
                    VALUE: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    FROM_MIN: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    FROM_MAX: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    TO_MIN: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    TO_MAX: { type: ArgumentType.NUMBER, defaultValue: 1 }
                }
            };

            // --- 积木13：计算距离 ---
            const distanceBlock = {
                opcode: 'calculateDistance',
                blockType: BlockType.REPORTER,
                text: translate({id: 'distanceBlock'}),
                arguments: {
                    X1: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    Y1: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    X2: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    Y2: { type: ArgumentType.NUMBER, defaultValue: 1 }
                }
            };

            // --- 积木14：限制数值范围 ---
            const clampBlock = {
                opcode: 'clampValue',
                blockType: BlockType.REPORTER,
                text: translate({id: 'clampBlock'}),
                arguments: {
                    VALUE: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    MIN: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    MAX: { type: ArgumentType.NUMBER, defaultValue: 1 }
                }
            };

            // --- 积木15：圆形碰撞检测 ---
            const circleCollisionBlock = {
                opcode: 'circleCollision',
                blockType: BlockType.BOOLEAN,
                text: translate({id: 'circleCollisionBlock'}),
                arguments: {
                    X1: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    Y1: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    R1: { type: ArgumentType.NUMBER, defaultValue: 1 },
                    X2: { type: ArgumentType.NUMBER, defaultValue: 2 },
                    Y2: { type: ArgumentType.NUMBER, defaultValue: 0 },
                    R2: { type: ArgumentType.NUMBER, defaultValue: 1 }
                }
            };

            return {
                id: 'FlorrUtils',
                color1: '#555555',
                color2: '#333333',
                name: translate({id: 'extensionName'}),
                blocks: [
                    // 预加载花瓣
                    petalBlock,
                    setPetalBlock,
                    '---',
                    // 花瓣槽位
                    slotBlock,
                    setSlotBlock,
                    '---',
                    // 生物生成
                    mobBlock,
                    setMobBlock,
                    '---',
                    // 稀有度
                    valueOfRarityBlock,
                    rarityOfValueBlock,
                    '---',
                    // 颜色
                    colorBlock,
                    '---',
                    // 逻辑
                    ternaryBlock,
                    stringToBooleanBlock,
                    '---',
                    // 数学计算
                    mapBlock,
                    distanceBlock,
                    clampBlock,
                    circleCollisionBlock
                ],
                menus: {
                    // 预加载花瓣字段菜单
                    petalFieldMenu: {
                        acceptReporters: false,
                        items: [
                            { text: translate({id: 'fieldX'}), value: 'x' },
                            { text: translate({id: 'fieldY'}), value: 'y' },
                            { text: translate({id: 'fieldCD'}), value: 'cd' },
                            { text: translate({id: 'fieldHealth'}), value: 'health' },
                            { text: translate({id: 'fieldType'}), value: 'type' },
                            { text: translate({id: 'fieldRarity'}), value: 'rarity' }
                        ]
                    },
                    // 花瓣槽位字段菜单
                    slotFieldMenu: {
                        acceptReporters: false,
                        items: [
                            { text: translate({id: 'slotFieldX'}), value: 'x' },
                            { text: translate({id: 'slotFieldY'}), value: 'y' },
                            { text: translate({id: 'slotFieldSX'}), value: 'sx' },
                            { text: translate({id: 'slotFieldSY'}), value: 'sy' },
                            { text: translate({id: 'fieldType'}), value: 'type' },
                            { text: translate({id: 'fieldRarity'}), value: 'rarity' }
                        ]
                    },
                    // 生物生成字段菜单
                    mobFieldMenu: {
                        acceptReporters: false,
                        items: [
                            { text: translate({id: 'mobFieldX'}), value: 'x' },
                            { text: translate({id: 'mobFieldY'}), value: 'y' },
                            { text: translate({id: 'mobFieldType'}), value: 'type' },
                            { text: translate({id: 'mobFieldRarity'}), value: 'rarity' },
                            { text: translate({id: 'mobFieldHealth'}), value: 'health' },
                            { text: translate({id: 'mobFieldMaxHealth'}), value: 'max_health' },
                            { text: translate({id: 'mobFieldDirection'}), value: 'direction' }
                        ]
                    },
                    rarityMenu: {
                        acceptReporters: false,
                        items: [
                            { text: '普通', value: 0 },
                            { text: '罕见', value: 1 },
                            { text: '稀有', value: 2 },
                            { text: '史诗', value: 3 },
                            { text: '传奇', value: 4 },
                            { text: '神话', value: 5 },
                            { text: '究极', value: 6 },
                            { text: '超级', value: 7 },
                            { text: '永恒', value: 8 },
                            { text: '唯一', value: 9 }
                        ]
                    },
                    colorMenu: {
                        acceptReporters: true,
                        items: [
                            { text: '普通 (common)', value: 'common' },
                            { text: '罕见 (unusual)', value: 'unusual' },
                            { text: '稀有 (rare)', value: 'rare' },
                            { text: '史诗 (epic)', value: 'epic' },
                            { text: '传奇 (legendary)', value: 'legendary' },
                            { text: '神话 (mythic)', value: 'mythic' },
                            { text: '究极 (ultra)', value: 'ultra' },
                            { text: '超级 (super)', value: 'super' },
                            { text: '永恒 (eternal)', value: 'eternal' },
                            { text: '唯一 (unique)', value: 'unique' },
                            { text: '通用 (generic)', value: 'generic' },
                            { text: '生命 (health)', value: 'health' },
                            { text: '伤害 (damage)', value: 'damage' },
                            { text: '护甲 (armor)', value: 'armor' },
                            { text: '持续 (duration)', value: 'duration' },
                            { text: '治疗 (heal)', value: 'heal' },
                            { text: '剧毒 (poison)', value: 'poison' },
                            { text: '闪电 (lightning)', value: 'lightning' },
                            { text: '魔法 (mana)', value: 'mana' },
                            { text: '危险 (danger)', value: 'danger' },
                            { text: '反射 (reflection)', value: 'reflection' },
                            { text: '灵能链接 (psionic)', value: 'psionic' },
                            { text: '死亡延缓 (undead)', value: 'undead' }
                        ]
                    }
                }
            };
        }

        // ============================================================
        // 通用方法：从列表读取指定项
        // ============================================================
        getListItemDataFromScratch (listName, index) {
            const targets = this._runtime.targets;
            for (let i = 0; i < targets.length; i++) {
                const target = targets[i];
                if (target.hasOwnProperty('variables')) {
                    for (const [varId, variable] of Object.entries(target.variables)) {
                        if (variable.name === listName && Array.isArray(variable.value)) {
                            if (index >= 1 && index <= variable.value.length) {
                                return Cast.toString(variable.value[index - 1]);
                            } else {
                                return '';
                            }
                        }
                    }
                }
            }
            return '';
        }

        // ============================================================
        // 通用方法：设置列表指定项
        // ============================================================
        setListItemDataInScratch (listName, index, value) {
            const targets = this._runtime.targets;
            for (let i = 0; i < targets.length; i++) {
                const target = targets[i];
                if (target.hasOwnProperty('variables')) {
                    for (const [varId, variable] of Object.entries(target.variables)) {
                        if (variable.name === listName && Array.isArray(variable.value)) {
                            if (index >= 1 && index <= variable.value.length) {
                                variable.value[index - 1] = value;
                                this._runtime.requestUpdate(target);
                                return;
                            } else {
                                return;
                            }
                        }
                    }
                }
            }
        }

        // ============================================================
        // 积木1：获取预加载花瓣字段
        // ============================================================
        getPetalField (args) {
            const index = Cast.toNumber(args.INDEX);
            const field = Cast.toString(args.FIELD);
            const rawData = this.getListItemDataFromScratch(this.petalListName, index);
            if (rawData === '') return '';
            try {
                const petal = JSON.parse(rawData);
                return petal.hasOwnProperty(field) ? Cast.toString(petal[field]) : '';
            } catch (e) {
                return '';
            }
        }

        // ============================================================
        // 积木2：设置预加载花瓣字段
        // ============================================================
        setPetalField (args) {
            const index = Cast.toNumber(args.INDEX);
            const field = Cast.toString(args.FIELD);
            const value = Cast.toString(args.VALUE);
            const rawData = this.getListItemDataFromScratch(this.petalListName, index);
            if (rawData === '') return;
            try {
                const petal = JSON.parse(rawData);
                petal[field] = value;
                this.setListItemDataInScratch(this.petalListName, index, JSON.stringify(petal));
            } catch (e) {
                console.error('setPetalField 错误:', e.message);
            }
        }

        // ============================================================
        // 积木3：获取花瓣槽位字段
        // ============================================================
        getSlotField (args) {
            const index = Cast.toNumber(args.INDEX);
            const field = Cast.toString(args.FIELD);
            const rawData = this.getListItemDataFromScratch(this.slotListName, index);
            if (rawData === '') return '';

            try {
                const slot = JSON.parse(rawData);
                if (field === 'x' && !slot.hasOwnProperty('x')) {
                    return slot.hasOwnProperty('sx') ? Cast.toString(slot.sx) : '';
                }
                if (field === 'y' && !slot.hasOwnProperty('y')) {
                    return slot.hasOwnProperty('sy') ? Cast.toString(slot.sy) : '';
                }
                return slot.hasOwnProperty(field) ? Cast.toString(slot[field]) : '';
            } catch (e) {
                return '';
            }
        }

        // ============================================================
        // 积木4：设置花瓣槽位字段
        // ============================================================
        setSlotField (args) {
            const index = Cast.toNumber(args.INDEX);
            const field = Cast.toString(args.FIELD);
            const value = Cast.toString(args.VALUE);
            const rawData = this.getListItemDataFromScratch(this.slotListName, index);
            if (rawData === '') return;
            try {
                const slot = JSON.parse(rawData);
                slot[field] = value;
                this.setListItemDataInScratch(this.slotListName, index, JSON.stringify(slot));
            } catch (e) {
                console.error('setSlotField 错误:', e.message);
            }
        }

        // ============================================================
        // 积木5：获取生物生成字段
        // ============================================================
        getMobField (args) {
            const index = Cast.toNumber(args.INDEX);
            const field = Cast.toString(args.FIELD);
            const rawData = this.getListItemDataFromScratch(this.mobListName, index);
            if (rawData === '') return '';

            try {
                const mob = JSON.parse(rawData);
                if (field === 'direction' && !mob.hasOwnProperty('direction')) {
                    return '0';
                }
                return mob.hasOwnProperty(field) ? Cast.toString(mob[field]) : '';
            } catch (e) {
                return '';
            }
        }

        // ============================================================
        // 积木6：设置生物生成字段
        // ============================================================
        setMobField (args) {
            const index = Cast.toNumber(args.INDEX);
            const field = Cast.toString(args.FIELD);
            const value = Cast.toString(args.VALUE);
            const rawData = this.getListItemDataFromScratch(this.mobListName, index);
            if (rawData === '') return;
            try {
                const mob = JSON.parse(rawData);
                mob[field] = value;
                this.setListItemDataInScratch(this.mobListName, index, JSON.stringify(mob));
            } catch (e) {
                console.error('setMobField 错误:', e.message);
            }
        }

        // ============================================================
        // 积木7：稀有度名称 → 数值
        // ============================================================
        getValueFromRarity (args) {
            return args.RARITY;
        }

        // ============================================================
        // 积木8：数值 → 稀有度名称
        // ============================================================
        getRarityFromValue (args) {
            const rarityMap = {
                0: '普通', 1: '罕见', 2: '稀有', 3: '史诗',
                4: '传奇', 5: '神话', 6: '究极', 7: '超级',
                8: '永恒', 9: '唯一'
            };
            const value = Cast.toNumber(args.NUMBER);
            return value in rarityMap ? rarityMap[value] : '未知';
        }

        // ============================================================
        // 积木9：获取颜色
        // ============================================================
        getColor (args) {
            const input = Cast.toString(args.COLOR_NAME).toLowerCase().trim();
            if (input === '') return '#FFFFFF';
            if (this.colorMap.hasOwnProperty(input)) return this.colorMap[input];
            if (this.zhToEnMap.hasOwnProperty(input)) {
                return this.colorMap[this.zhToEnMap[input]];
            }
            return '#FFFFFF';
        }

        // ============================================================
        // 积木10：三元运算符
        // ============================================================
        ternary (args) {
            const condition = Cast.toBoolean(args.CONDITION);
            return condition ? Cast.toString(args.TRUE_VALUE) : Cast.toString(args.FALSE_VALUE);
        }

        // ============================================================
        // 积木11：字符串转布尔值
        // ============================================================
        stringToBoolean (args) {
            const text = Cast.toString(args.TEXT).toLowerCase().trim();
            return text;
        }

        // ============================================================
        // 积木12：线性映射
        // ============================================================
        mapValue (args) {
            const value = Cast.toNumber(args.VALUE);
            const fromMin = Cast.toNumber(args.FROM_MIN);
            const fromMax = Cast.toNumber(args.FROM_MAX);
            const toMin = Cast.toNumber(args.TO_MIN);
            const toMax = Cast.toNumber(args.TO_MAX);

            // 防止除以零
            if (fromMax === fromMin) {
                return toMin;
            }

            // 线性映射公式：将 value 从 [fromMin, fromMax] 映射到 [toMin, toMax]
            const t = (value - fromMin) / (fromMax - fromMin);
            const result = toMin + t * (toMax - toMin);
            return result;
        }

        // ============================================================
        // 积木13：计算两点距离
        // ============================================================
        calculateDistance (args) {
            const x1 = Cast.toNumber(args.X1);
            const y1 = Cast.toNumber(args.Y1);
            const x2 = Cast.toNumber(args.X2);
            const y2 = Cast.toNumber(args.Y2);

            const dx = x2 - x1;
            const dy = y2 - y1;
            return Math.sqrt(dx * dx + dy * dy);
        }

        // ============================================================
        // 积木14：限制数值范围
        // ============================================================
        clampValue (args) {
            const value = Cast.toNumber(args.VALUE);
            const min = Cast.toNumber(args.MIN);
            const max = Cast.toNumber(args.MAX);

            if (value < min) return min;
            if (value > max) return max;
            return value;
        }

        // ============================================================
        // 积木15：圆形碰撞检测
        // ============================================================
        circleCollision (args) {
            const x1 = Cast.toNumber(args.X1);
            const y1 = Cast.toNumber(args.Y1);
            const r1 = Cast.toNumber(args.R1);
            const x2 = Cast.toNumber(args.X2);
            const y2 = Cast.toNumber(args.Y2);
            const r2 = Cast.toNumber(args.R2);

            const dx = x2 - x1;
            const dy = y2 - y1;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance <= r1 + r2;
        }
    }

    extensions.register(new MyExtension(runtime));

}(Scratch));