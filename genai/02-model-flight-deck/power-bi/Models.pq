let
    Source = Csv.Document(File.Contents(DataPath), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Touched = Table.ReplaceValue(Headers, "", null, Replacer.ReplaceValue, {"overall","single","live","multi","missing_tool","missing_param","long_context","memory","search","cost","p95"}),
    Models = Table.TransformColumnTypes(Touched, {{"model", type text},{"org", type text},{"overall", type number},{"single", type number},{"live", type number},{"multi", type number},{"missing_tool", type number},{"missing_param", type number},{"long_context", type number},{"memory", type number},{"search", type number},{"cost", type number},{"p95", type number}}, "en-US"),
    Fraction = Table.TransformColumns(Models,List.Transform({"overall","single","live","multi","missing_tool","missing_param","long_context","memory","search"}, (n) => {n, each if _ = null then null else _ / 100, type number}))
in
    Fraction
