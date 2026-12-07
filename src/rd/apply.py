# Inlines rd/rd.css and rd/rd.js into the template between markers (re-runnable).
import re, pathlib
T = pathlib.Path("/home/claude/site/site_template.html"); s = T.read_text()
css = pathlib.Path("/home/claude/site/rd/rd.css").read_text(); js = pathlib.Path("/home/claude/site/rd/rd.js").read_text()
C0, C1, J0, J1 = "/*RD-CSS-START*/", "/*RD-CSS-END*/", "<!--RD-JS-START-->", "<!--RD-JS-END-->"
if C0 not in s: s = s.replace("</style></head>", C0 + C1 + "\n</style></head>", 1)
s = re.sub(re.escape(C0) + ".*?" + re.escape(C1), lambda m: C0 + "\n" + css + "\n" + C1, s, flags=re.S)
if J0 not in s: s = s.replace("<script>/*__R2JS__*/</script>", "<script>/*__R2JS__*/</script>\n" + J0 + J1, 1)
s = re.sub(re.escape(J0) + ".*?" + re.escape(J1), lambda m: J0 + "<script>\n" + js + "\n</script>" + J1, s, flags=re.S)
T.write_text(s); print("applied", len(s))
