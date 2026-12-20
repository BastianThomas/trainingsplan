# Trainingsplan

Eine Web-App für das Training im Home-Gym: Wochenansicht, Tagesansicht zum Abhaken, Protokoll mit Gewichten und Wiederholungen, Auswertung über Monat, Quartal und Jahr. Läuft auf iPhone und iPad vom Home-Bildschirm, auch offline. Die Daten liegen in einer eigenen, kostenlosen Supabase-Datenbank. Jede Person hat ein eigenes Konto und sieht nur ihre eigenen Daten.

## Einrichtung (einmalig, ca. 10 Minuten)

### 1. Supabase-Projekt anlegen
1. Auf [supabase.com](https://supabase.com) kostenlos registrieren und **New project** wählen. Region: Frankfurt (eu-central-1).
2. Im Projekt links **SQL Editor** öffnen, den Inhalt von [`supabase/setup.sql`](supabase/setup.sql) einfügen und **Run** drücken.
3. **Authentication → URL Configuration**: Bei **Site URL** die Adresse der App eintragen (siehe Schritt 2), z. B. `https://BENUTZERNAME.github.io/trainingsplan/`. Dieselbe Adresse auch unter **Redirect URLs** eintragen.
4. **Project Settings → Data API**: Die **Project URL** kopieren. **Project Settings → API Keys**: den **Publishable key** kopieren (bei älteren Projekten heißt er **anon public**).

Den Publishable Key darf man öffentlich sehen. Die Daten schützt die Zeilen-Sicherheit aus `setup.sql`: Jede Person kommt nur an ihre eigenen Einträge.

### 2. App auf GitHub Pages
1. Im Repository **Settings → Pages**: Source **Deploy from a branch**, Branch **main**, Ordner **/ (root)**.
2. Nach ein bis zwei Minuten läuft die App unter `https://BENUTZERNAME.github.io/trainingsplan/`.
3. Projekt-URL und Key entweder in [`config.js`](config.js) eintragen (dann muss sie niemand eingeben) oder beim ersten Start in der App eingeben.

### 3. Auf iPhone und iPad
1. Die Adresse in **Safari** öffnen.
2. **Teilen → Zum Home-Bildschirm**.
3. **Neues Konto anlegen**, den Link in der Bestätigungs-E-Mail antippen, dann anmelden.

## Mehrere Personen
Jede Person legt in der App ihr eigenes Konto mit E-Mail und Passwort an und bekommt den Startplan als Vorlage, den sie unter **Pläne** anpassen kann. Wer keine fremden Konten will: In Supabase unter **Authentication → Sign In / Providers** den Schalter **Allow new users to sign up** ausschalten, sobald alle ihr Konto haben.

## Sichern
Unter **Pläne → Daten** lassen sich alle Daten als JSON-Datei sichern (z. B. in iCloud Drive) und wieder laden.

## Aufbau
- `index.html`: Oberfläche und Styles
- `app.js`: App-Logik (Wochenplan, Tagesansicht, Protokoll, Auswertung, Speichern und Abgleich)
- `config.js`: Supabase-Verbindung
- `sw.js`, `manifest.webmanifest`, `icons/`: Offline-Betrieb und Home-Bildschirm
- `vendor/supabase.js`: Supabase-Bibliothek 2.120.0 (MIT-Lizenz)
- `supabase/setup.sql`: Tabelle und Zugriffsregeln

Nach Änderungen an den Dateien in `sw.js` die Versionsnummer (`tp-v2`) erhöhen, damit iPhone und iPad die neue Version laden.
