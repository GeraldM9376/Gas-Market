CREATE OR REPLACE FUNCTION public.assign_order_rider(
    target_order_id uuid,
    target_rider_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_business_id uuid;
    v_order_status text;
    v_rider_business_id uuid;
    v_rider_available boolean;
    v_rider_name text;
BEGIN
    IF (SELECT auth.uid()) IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    SELECT o.business_id, o.status
    INTO v_business_id, v_order_status
    FROM public.orders AS o
    WHERE o.id = target_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order not found.';
    END IF;

    IF NOT public.has_business_role(
        v_business_id,
        ARRAY['owner', 'manager']
    ) THEN
        RAISE EXCEPTION 'You are not authorized to assign riders for this business.';
    END IF;

    IF v_order_status <> 'accepted' THEN
        RAISE EXCEPTION 'Only accepted orders can be assigned to a rider.';
    END IF;

    SELECT r.business_id, r.is_available, r.full_name
    INTO v_rider_business_id, v_rider_available, v_rider_name
    FROM public.riders AS r
    WHERE r.id = target_rider_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Rider not found.';
    END IF;

    IF v_rider_business_id <> v_business_id THEN
        RAISE EXCEPTION 'This rider does not belong to your business.';
    END IF;

    IF NOT v_rider_available THEN
        RAISE EXCEPTION 'This rider is no longer available.';
    END IF;

    UPDATE public.orders
    SET rider_id = target_rider_id,
        status = 'rider_assigned',
        updated_at = now()
    WHERE id = target_order_id;

    UPDATE public.riders
    SET is_available = false
    WHERE id = target_rider_id;

    RETURN jsonb_build_object(
        'success', true,
        'rider_name', v_rider_name,
        'status', 'rider_assigned'
    );
END;
$$;

REVOKE ALL ON FUNCTION public.assign_order_rider(uuid, uuid)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.assign_order_rider(uuid, uuid)
TO authenticated;