#!/usr/bin/env python3
"""Static checks for the "Are You the One Who Left the Cave With Me?" add-on.

Checks performed:
  * every JSON file parses
  * both manifests: format_version, unique valid UUIDs, script entry, module
    dependencies (@minecraft/server 2.12.0, @minecraft/server-ui 2.4.0)
  * cross references: items <-> lang <-> item_texture <-> textures,
    entity <-> client entity <-> geometry <-> animation <-> render controller
  * every script file parses as an ES module (node --check) and every relative
    import resolves to a real exported symbol
  * every i18n key used by the scripts exists in i18n.js (en + ar)
  * every key in the .lang files is unique and non-empty

Run:  python3 tools/validate.py
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import uuid

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BP = os.path.join(ROOT, "CaveCamera_BP")
RP = os.path.join(ROOT, "CaveCamera_RP")

errors = []
warnings = []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def check_json_all():
    count = 0
    for base in (BP, RP):
        for dirpath, _dirs, files in os.walk(base):
            for fn in files:
                if fn.endswith(".json"):
                    p = os.path.join(dirpath, fn)
                    count += 1
                    try:
                        load_json(p)
                    except Exception as e:  # noqa: BLE001
                        err("JSON parse error in %s: %s" % (os.path.relpath(p, ROOT), e))
    return count


def check_manifests():
    bp = load_json(os.path.join(BP, "manifest.json"))
    rp = load_json(os.path.join(RP, "manifest.json"))
    seen = {}
    for name, pack, expected_type in (("BP", bp, "data"), ("RP", rp, "resources")):
        if pack.get("format_version") != 2:
            err("%s manifest format_version must be 2" % name)
        header = pack.get("header", {})
        u = header.get("uuid", "")
        try:
            uuid.UUID(u)
        except Exception:  # noqa: BLE001
            err("%s header uuid invalid: %r" % (name, u))
        if u in seen:
            err("duplicate uuid %s (%s and %s)" % (u, seen[u], name))
        seen[u] = name
        if not isinstance(header.get("version"), list) or len(header["version"]) != 3:
            err("%s header version must be [x, y, z]" % name)
        if header.get("min_engine_version") != [1, 26, 70]:
            err("%s min_engine_version expected [1, 26, 70]" % name)
        mods = pack.get("modules", [])
        types = [m.get("type") for m in mods]
        if expected_type not in types:
            err("%s manifest missing a %s module" % (name, expected_type))
        for m in mods:
            mu = m.get("uuid", "")
            try:
                uuid.UUID(mu)
            except Exception:  # noqa: BLE001
                err("%s module uuid invalid: %r" % (name, mu))
            if mu in seen:
                err("duplicate uuid %s (%s and %s module)" % (mu, seen[mu], name))
            seen[mu] = name + " module"

    rp_uuid = rp["header"]["uuid"]
    deps = bp.get("dependencies", [])
    dep_desc = []
    for d in deps:
        if "module_name" in d:
            dep_desc.append((d["module_name"], d.get("version")))
        else:
            dep_desc.append((d.get("uuid"), d.get("version")))
    if ("@minecraft/server", "2.12.0") not in dep_desc:
        err("BP must depend on @minecraft/server 2.12.0, got %r" % (dep_desc,))
    if ("@minecraft/server-ui", "2.4.0") not in dep_desc:
        err("BP must depend on @minecraft/server-ui 2.4.0")
    if (rp_uuid, rp["header"]["version"]) not in dep_desc:
        err("BP must depend on the RP uuid/version")

    script_modules = [m for m in bp.get("modules", []) if m.get("type") == "script"]
    if len(script_modules) != 1:
        err("BP must have exactly one script module")
    else:
        sm = script_modules[0]
        if sm.get("language") != "javascript":
            err("script module language must be javascript")
        entry = os.path.join(BP, sm.get("entry", ""))
        if not os.path.isfile(entry):
            err("script entry not found: %s" % sm.get("entry"))
    return bp, rp


def check_items_lang_textures():
    items = {}
    for fn in os.listdir(os.path.join(BP, "items")):
        doc = load_json(os.path.join(BP, "items", fn))
        if doc.get("format_version") != "1.26.30":
            err("item %s format_version is %r" % (fn, doc.get("format_version")))
        item = doc.get("minecraft:item", {})
        desc = item.get("description", {})
        ident = desc.get("identifier", "")
        if not ident.startswith("cave:"):
            err("item %s identifier %r" % (fn, ident))
        items[ident] = doc

    tex = load_json(os.path.join(RP, "textures", "item_texture.json"))
    tex_data = tex.get("texture_data", {})
    lang_en = read_lang(os.path.join(RP, "texts", "en_US.lang"))
    lang_ar = read_lang(os.path.join(RP, "texts", "ar_SA.lang"))

    for ident, doc in items.items():
        comps = doc["minecraft:item"]["components"]
        dn = comps.get("minecraft:display_name", {}).get("value", "")
        if dn not in lang_en:
            err("item %s display_name key %r missing from en_US.lang" % (ident, dn))
        if dn not in lang_ar:
            err("item %s display_name key %r missing from ar_SA.lang" % (ident, dn))
        icon = comps.get("minecraft:icon", {})
        if isinstance(icon, dict):
            icon_key = icon.get("textures", {}).get("default") or icon.get("texture")
        else:
            icon_key = icon
        if icon_key not in tex_data:
            err("item %s icon key %r missing from item_texture.json" % (ident, icon_key))
        else:
            tex_path = tex_data[icon_key]["textures"]
            if not os.path.isfile(os.path.join(RP, tex_path + ".png")):
                err("item %s texture file missing: %s.png" % (ident, tex_path))
        mc = doc["minecraft:item"]["description"].get("menu_category", {}).get("category")
        if not mc:
            err("item %s has no creative menu_category" % ident)
    return items


def read_lang(path):
    out = {}
    with open(path, "r", encoding="utf-8") as f:
        for i, line in enumerate(f, 1):
            line = line.rstrip("\n")
            if not line.strip() or line.startswith("#"):
                continue
            if "=" not in line:
                err("%s:%d missing '=': %r" % (os.path.relpath(path, ROOT), i, line))
                continue
            k, v = line.split("=", 1)
            if k in out:
                err("%s:%d duplicate key %r" % (os.path.relpath(path, ROOT), i, k))
            if not v.strip():
                err("%s:%d empty value for %r" % (os.path.relpath(path, ROOT), i, k))
            out[k] = v
    return out


def check_lang_files():
    for base in (BP, RP):
        for name in ("en_US.lang", "ar_SA.lang"):
            read_lang(os.path.join(base, "texts", name))
    rp_en = read_lang(os.path.join(RP, "texts", "en_US.lang"))
    rp_ar = read_lang(os.path.join(RP, "texts", "ar_SA.lang"))
    for k in rp_en:
        if k not in rp_ar:
            err("ar_SA.lang missing key %r" % k)
    for k in rp_ar:
        if k not in rp_en:
            err("en_US.lang missing key %r" % k)
    for k in ("pack.name", "pack.description"):
        if k not in rp_en:
            err("RP lang missing %r" % k)
    # arabic values should actually contain arabic letters
    if not re.search(r"[\u0600-\u06FF]", rp_ar.get("pack.name", "")):
        err("ar_SA.lang pack.name is not Arabic")


def check_entity():
    ent = load_json(os.path.join(BP, "entities", "shadow.json"))
    e = ent["minecraft:entity"]
    ident = e["description"]["identifier"]
    if ident != "cave:shadow":
        err("entity identifier is %r" % ident)
    if e["description"].get("is_spawnable") is not False:
        err("shadow must not be spawnable (is_spawnable false)")
    if e["description"].get("is_summonable") is not True:
        err("shadow must be summonable")
    comps = e["components"]
    for banned in ("minecraft:movement", "minecraft:navigation.walk", "minecraft:behavior.float"):
        if banned in comps:
            err("shadow entity must have no AI component %s" % banned)
    if "minecraft:physics" in comps and comps["minecraft:physics"].get("has_gravity") is not False:
        err("shadow physics must disable gravity")
    props = e["description"].get("properties", {})
    for p in ("cave:moving", "cave:sneak", "cave:air", "cave:swing", "cave:pitch"):
        if p not in props:
            err("entity property %s missing" % p)
        elif not props[p].get("client_sync"):
            err("entity property %s must be client_sync" % p)

    client = load_json(os.path.join(RP, "entity", "shadow.entity.json"))
    cen = client["minecraft:client_entity"]["description"]
    if cen["identifier"] != ident:
        err("client entity identifier mismatch")
    geo = load_json(os.path.join(RP, "models", "entity", "shadow.geo.json"))
    geo_ids = [g["description"]["identifier"] for g in geo["minecraft:geometry"]]
    for gkey, gid in cen.get("geometry", {}).items():
        if gid not in geo_ids:
            err("client entity geometry %r -> %r not found in geo file" % (gkey, gid))
    anim = load_json(os.path.join(RP, "animations", "shadow.animation.json"))
    anim_ids = list(anim.get("animations", {}).keys())
    for akey, aid in cen.get("animations", {}).items():
        if aid not in anim_ids:
            err("client entity animation %r -> %r not found" % (akey, aid))
    rc = load_json(os.path.join(RP, "render_controllers", "shadow.render_controllers.json"))
    for rcid in cen.get("render_controllers", []):
        if rcid not in rc.get("render_controllers", {}):
            err("render controller %r not found" % rcid)
    for tkey, tpath in cen.get("textures", {}).items():
        if not os.path.isfile(os.path.join(RP, tpath + ".png")):
            err("client entity texture missing: %s.png" % tpath)
    # anim scripts referenced must exist in animations map
    for a in cen.get("scripts", {}).get("animate", []):
        if a not in cen.get("animations", {}):
            err("scripts.animate references unknown animation %r" % a)

    # molang entity properties used by animations must exist in the BP entity
    raw = open(os.path.join(RP, "animations", "shadow.animation.json"), encoding="utf-8").read()
    for used in set(re.findall(r"query\.property\('([^']+)'\)", raw)):
        if used not in props:
            err("animation uses entity property %r which the BP entity does not define" % used)

    # geometry bone names used by animations must exist
    bone_names = set()
    for g in geo["minecraft:geometry"]:
        for b in g.get("bones", []):
            bone_names.add(b["name"])
    for aname, adef in anim.get("animations", {}).items():
        for bone in adef.get("bones", {}).keys():
            if bone not in bone_names:
                err("animation %s animates unknown bone %r" % (aname, bone))


def check_scripts():
    scripts_dir = os.path.join(BP, "scripts")
    files = sorted(f for f in os.listdir(scripts_dir) if f.endswith(".js"))
    tmp = tempfile.mkdtemp(prefix="cc_validate_")
    try:
        shutil.copytree(scripts_dir, os.path.join(tmp, "scripts"))
        with open(os.path.join(tmp, "package.json"), "w") as f:
            f.write('{"type":"module"}')
        # 1) syntax check + export table
        exports = {}
        for fn in files:
            path = os.path.join(tmp, "scripts", fn)
            r = subprocess.run(["node", "--check", path], capture_output=True, text=True)
            if r.returncode != 0:
                err("syntax error in %s:\n%s" % (fn, (r.stderr or r.stdout).strip()[:600]))
            src = open(os.path.join(scripts_dir, fn), encoding="utf-8").read()
            names = set()
            for m in re.finditer(r"export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)", src):
                names.add(m.group(1))
            for m in re.finditer(r"export\s*\{([^}]*)\}", src):
                for part in m.group(1).split(","):
                    part = part.strip()
                    if not part:
                        continue
                    names.add(part.split(" as ")[-1].strip())
            exports[fn] = names

        # 2) relative imports resolve + named exports exist
        import_re = re.compile(r"import\s*\{([^}]*)\}\s*from\s*['\"]([^'\"]+)['\"]", re.S)
        for fn in files:
            src = open(os.path.join(scripts_dir, fn), encoding="utf-8").read()
            for m in import_re.finditer(src):
                spec = m.group(2)
                if spec.startswith("@minecraft/"):
                    continue
                if not spec.startswith("./"):
                    warn("%s imports non-relative module %r" % (fn, spec))
                    continue
                target = spec[2:]
                if target not in files:
                    err("%s imports missing file %r" % (fn, spec))
                    continue
                for part in m.group(1).split(","):
                    part = part.strip()
                    if not part:
                        continue
                    sym = part.split(" as ")[0].strip()
                    if sym not in exports[target]:
                        err("%s imports %r from %r but it is not exported" % (fn, sym, spec))

        # 3) no leftover TODO/placeholder markers
        for fn in files:
            src = open(os.path.join(scripts_dir, fn), encoding="utf-8").read()
            for bad in ("TODO", "FIXME", "PLACEHOLDER", "NotImplemented"):
                if bad in src:
                    err("%s still contains %s" % (fn, bad))

        # 4) i18n keys: every literal key used in scripts exists in i18n.js
        i18n_src = open(os.path.join(scripts_dir, "i18n.js"), encoding="utf-8").read()
        keys = set(re.findall(r'^\s*"([a-z][a-z0-9_.]+)":\s*\{', i18n_src, re.M))
        props_src = open(os.path.join(scripts_dir, "config.js"), encoding="utf-8").read()
        ignored = set(re.findall(r'"([A-Za-z0-9_.:]+)"', props_src))
        literal_re = re.compile(r'"([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)"')
        for fn in files:
            if fn == "i18n.js":
                continue
            src = open(os.path.join(scripts_dir, fn), encoding="utf-8").read()
            for m in literal_re.finditer(src):
                lit = m.group(1)
                if lit.startswith("cc.") or lit in ignored:
                    continue
                if lit not in keys:
                    err("%s uses i18n key %r that is not defined in i18n.js" % (fn, lit))
        # 5) every i18n entry has en + ar and matching placeholders
        entries = {}
        for m0 in re.finditer(r'"([a-z][a-z0-9_.]+)":\s*\{', i18n_src):
            key = m0.group(1)
            i = m0.end() - 1
            depth = 0
            in_str = False
            esc = False
            j = i
            while j < len(i18n_src):
                ch = i18n_src[j]
                if in_str:
                    if esc:
                        esc = False
                    elif ch == "\\":
                        esc = True
                    elif ch == '"':
                        in_str = False
                else:
                    if ch == '"':
                        in_str = True
                    elif ch == "{":
                        depth += 1
                    elif ch == "}":
                        depth -= 1
                        if depth == 0:
                            break
                j += 1
            entries[key] = i18n_src[i : j + 1]
        for key, block in entries.items():
            if "en:" not in block or "ar:" not in block:
                err("i18n key %r is missing en or ar" % key)
                continue
            en_part = block.split("ar:")[0]
            ar_part = block.split("ar:")[1]
            ph_en = set(re.findall(r"\{(\d+)\}", en_part))
            ph_ar = set(re.findall(r"\{(\d+)\}", ar_part))
            if ph_en != ph_ar:
                err("i18n key %r placeholders differ between en and ar: %r vs %r" % (key, ph_en, ph_ar))
        if len(entries) != len(keys):
            err("i18n entry parser found %d entries but %d keys" % (len(entries), len(keys)))
        # 6) no dynamic-key family missing (scene.type.* / scene.path.*)
        for t in ("path", "orbit", "follow", "lookat", "static"):
            if "scene.type." + t not in keys:
                err("missing i18n key scene.type.%s" % t)
        for p in ("smooth", "linear"):
            if "scene.path." + p not in keys:
                err("missing i18n key scene.path.%s" % p)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def check_textures():
    from PIL import Image  # noqa: PLC0415

    needed = [
        os.path.join(BP, "pack_icon.png"),
        os.path.join(RP, "pack_icon.png"),
        os.path.join(RP, "textures", "items", "directors_camera.png"),
        os.path.join(RP, "textures", "items", "shadow_mask.png"),
        os.path.join(RP, "textures", "entity", "shadow.png"),
    ]
    for p in needed:
        if not os.path.isfile(p):
            err("missing texture %s" % os.path.relpath(p, ROOT))
            continue
        try:
            im = Image.open(p)
            im.verify()
        except Exception as e:  # noqa: BLE001
            err("bad PNG %s: %s" % (os.path.relpath(p, ROOT), e))
    # shadow skin must be pure black with faint white eyes
    im = Image.open(needed[-1]).convert("RGBA")
    dark = 0
    light = 0
    for px in list(im.getdata()):
        if px[0] == 0 and px[1] == 0 and px[2] == 0:
            dark += 1
        elif px[0] > 120:
            light += 1
    if dark < 4000:
        err("shadow.png is not mostly pure black (dark=%d)" % dark)
    if not (1 <= light <= 40):
        err("shadow.png should have a few faint eye pixels only (light=%d)" % light)


def main():
    n_json = check_json_all()
    check_manifests()
    check_items_lang_textures()
    check_lang_files()
    check_entity()
    check_scripts()
    check_textures()

    print("JSON files parsed: %d" % n_json)
    for w in warnings:
        print("WARN  " + w)
    if errors:
        print("\n%d ERROR(S):" % len(errors))
        for e in errors:
            print("  - " + e)
        sys.exit(1)
    print("All checks passed.")


if __name__ == "__main__":
    main()
