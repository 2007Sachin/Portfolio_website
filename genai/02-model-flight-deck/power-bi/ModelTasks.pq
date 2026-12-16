let
    Scores = Table.Unpivot(Table.SelectColumns(Models,{"model","single","live","multi","missing_tool","missing_param","long_context"}), {"single","live","multi","missing_tool","missing_param","long_context"},"task","accuracy"),
    Captions = [single="Offline tool calls",live="Live tool-call tests",multi="Multi-turn workflows",missing_tool="Missing tool",missing_param="Missing parameter",long_context="Long context"],
    WithLabel = Table.AddColumn(Scores,"task_label", each Record.Field(Captions,[task]),type text)
in
    WithLabel
