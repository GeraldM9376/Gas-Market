CREATE OR REPLACE FUNCTION public.set_rider_availability(
    requested_availability boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_rider_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    SELECT id INTO v_rider_id
    FROM public.riders
    WHERE user_id = auth.uid()
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No rider account is linked to this login.';
    END IF;

    IF requested_availability = true AND EXISTS (
        SELECT 1
        FROM public.orders
        WHERE rider_id = v_rider_id
          AND status IN ('rider_assigned', 'picked_up', 'on_the_way', 'arriving')
    ) THEN
        RAISE EXCEPTION 'Complete your active delivery before becoming available.';
    END IF;

    UPDATE public.riders
    SET is_available = requested_availability
    WHERE id = v_rider_id;

    RETURN jsonb_build_object(
        'success', true,
        'is_available', requested_availability
    );
END;
$$;

REVOKE ALL ON FUNCTION public.set_rider_availability(boolean)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.set_rider_availability(boolean)
TO authenticated;