/* build.sh: load core.js, dump.js (NOPRINT), every ult/*.js, then this */
o.ultErr = typeof ULT_ERR === 'undefined' ? [] : ULT_ERR;
print(JSON.stringify(o));
