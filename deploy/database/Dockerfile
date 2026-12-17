# Keep SQL-only TIGER restore compatibility: upstream PostGIS 3.7 split it out.
FROM postgis/postgis:18-3.6@sha256:4a43e3c3e5d55b9208240fc71db543b79c638766280c625a425bd0a2390989c4 AS tiger_sql
FROM postgis/postgis:18-3.7@sha256:7ef5be7f9886f2e5d47862ab9beb1f69e773e72d0148efaf77354784ed532142
# No 3.6 shared libraries or core PostGIS SQL are copied into the 3.7 runtime.
COPY --from=tiger_sql /usr/share/postgresql/18/extension/postgis_tiger_geocoder* /usr/share/postgresql/18/extension/
