/* ================= ИГРА ДО 2000 ГОДА, блок 2: поздние таблицы техники ================= */
tech2000Refs(['apc','spg','htank','ifv']);
// работы 0.60: вездеход и микроавтобус после 1960 года берут всё больше (оценка)
Object.assign(JOB_SH.offroad,{1980:0.035,2000:0.04});Object.assign(JOB_SH.minibus,{1980:0.045,2000:0.05});tabTouch(JOB_SH.offroad);tabTouch(JOB_SH.minibus);
