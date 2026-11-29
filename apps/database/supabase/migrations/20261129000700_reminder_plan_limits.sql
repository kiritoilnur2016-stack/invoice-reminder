BEGIN;

DO $$
DECLARE
    v_definition text;
    v_anchor text := '    v_now := clock_timestamp();';
    v_replacement text := '
    IF public.get_effective_plan(p_user_id)
       IS DISTINCT FROM ''pro'' THEN
        RETURN ''pro_required'';
    END IF;

    v_now := clock_timestamp();';
BEGIN
    SELECT pg_get_functiondef(
        'public.reserve_reminder(uuid,uuid,text)'::regprocedure
    )
    INTO v_definition;

    IF position('pro_required' IN v_definition) > 0 THEN
        RAISE EXCEPTION 'Plan protection already exists';
    END IF;

    IF position(v_anchor IN v_definition) = 0 THEN
        RAISE EXCEPTION 'Insertion point not found';
    END IF;

    EXECUTE replace(
        v_definition,
        v_anchor,
        v_replacement
    );
END;
$$;

REVOKE ALL ON FUNCTION
public.reserve_reminder(uuid, uuid, text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.reserve_reminder(uuid, uuid, text)
TO service_role;

COMMIT;