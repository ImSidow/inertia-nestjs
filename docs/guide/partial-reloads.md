---
description: "Partial reloads in NestJS with Inertia.js: reload only some props, including nested dot-path props."
---

# Partial reloads and nested props

Prop helpers work at any depth, and partial reloads accept dot paths:

```ts
return {
    auth: {
        user: req.user,
        permissions: lazy(() => this.getPermissions()),
    },
    stats: { visits: defer(() => this.countVisits()) },
};
```

```ts
router.reload({ only: ['auth.permissions'] });   // returns { auth: { permissions: [...] } }
router.reload({ except: ['auth.permissions'] });
```

Partial reloads always include `errors`, so stale validation errors get cleared. Shared props are listed in the page's `sharedProps`, and partial reloads filter them like any other prop.
