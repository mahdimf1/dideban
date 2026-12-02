# Backup and restore (SQLite)

The whole store lives in one file inside the `dideban-data` Docker volume. Back it up daily and copy it OFF the server.

    # inside the running container (consistent snapshot; keeps the newest 14 in /app/data/backups)
    docker exec dideban node scripts/backup.cjs

    # daily at 03:15 via cron on the host
    15 3 * * * docker exec dideban node scripts/backup.cjs >> /var/log/dideban-backup.log 2>&1

    # copy the newest backup to your machine / object storage
    docker cp dideban:/app/data/backups/. ./dideban-backups/

Restore: stop the app (`docker compose stop web`), replace `dideban.db` in the volume with a backup copy, start again.
Test a restore at least once; an untested backup is not a backup.
