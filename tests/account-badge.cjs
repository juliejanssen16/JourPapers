const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=fs.existsSync(__dirname+'/../dist/jp-account-core.js')?'../dist':'..';
const {profileBadge}=require(base+'/jp-account-core.js');
const profile=(user_metadata,provider='google')=>({app_metadata:{provider},user_metadata});
assert.deepEqual(profileBadge(null),{initials:'',photo:''});
assert.deepEqual(profileBadge(profile({name:' Élodie de Test ',picture:'https://lh3.googleusercontent.com/a/stub'},'email')),{initials:'',photo:''});
assert.deepEqual(profileBadge(profile({name:' Élodie Test ',picture:'https://lh3.googleusercontent.com/a/stub'})),{initials:'ÉT',photo:'https://lh3.googleusercontent.com/a/stub'});
assert.deepEqual(profileBadge(profile({name:'Guest',avatar_url:'http://lh3.googleusercontent.com/foo',picture:'https://lh5.googleusercontent.com/fallback'})),{initials:'G',photo:'https://lh5.googleusercontent.com/fallback'});
for(const picture of ['data:image/svg+xml,test','javascript:void(0)','https://lh3.googleusercontent.com.example.net/image','https://lh3.googleusercontent.com@elsewhere.test/avatar','https://someother.googleusercontent.com/p','https://hello@lh3.googleusercontent.com/a','https://lh3.googleusercontent.com:444/a']){
 assert.equal(profileBadge(profile({picture})).photo,'',picture);
}
assert.equal(profileBadge(profile({email:'unused@example.test'})).initials,'');
console.log('Account badge: Google-only photo URLs, initials, and missing-data fallbacks passed.');
