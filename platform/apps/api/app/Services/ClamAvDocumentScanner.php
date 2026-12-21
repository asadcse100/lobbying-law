<?php

namespace App\\Services;

use Throwable;

class ClamAvDocumentScanner
{
    /**
     * ClamD TCP is only suitable for a trusted private network or localhost.
     * The daemon does not authenticate or encrypt its TCP protocol.
     */
    public function ping(): bool
    {
        $socket = $this->connect();

        if (! is_resource($socket)) {
            return false;
        }

        try {
            if (! $this->writeAll($socket, "zPING\\0")) {
                return false;
            }

            $reply = $this->readReply($socket);

            return trim(str_replace("\\0", '', $reply)) === 'PONG';
        } catch (Throwable) {
            return false;
        } finally {
            fclose($socket);
        }
    }

    /**
     * Returns clean, infected, or unavailable. A file is never released unless clean.
     */
    public function scan(string $absolutePath): string
    {
        if (! is_file($absolutePath) || ! is_readable($absolutePath)) {
            return 'unavailable';
        }

        $file = @fopen($absolutePath, 'rb');
        if (! is_resource($file)) {
            return 'unavailable';
        }

        $socket = $this->connect();
        if (! is_resource($socket)) {
            fclose($file);

            return 'unavailable';
        }

        try {
            if (! $this->writeAll($socket, "zINSTREAM\\0")) {
                return 'unavailable';
            }

            while (! feof($file)) {
                $chunk = fread($file, 1024 * 1024);

                if ($chunk === false) {
                    return 'unavailable';
                }

                if ($chunk === '') {
                    if (feof($file)) {
                        break;
                    }

                    return 'unavailable';
                }

                if (! $this->writeAll($socket, pack('N', strlen($chunk))) ||
                    ! $this->writeAll($socket, $chunk)) {
                    return 'unavailable';
                }
            }

            // A zero-length chunk terminates the INSTREAM request.
            if (! $this->writeAll($socket, pack('N', 0))) {
                return 'unavailable';
            }

            $reply = $this->readReply($socket);
            $metadata = stream_get_meta_data($socket);

            if (($metadata['timed_out'] ?? false) || trim($reply) === '') {
                return 'unavailable';
            }

            if (preg_match('/\\bFOUND\\b/i', $reply) === 1) {
                return 'infected';
            }

            if (preg_match('/\\bOK\\b/i', $reply) === 1) {
                return 'clean';
            }

            return 'unavailable';
        } catch (Throwable) {
            return 'unavailable';
        } finally {
            fclose($file);
            fclose($socket);
        }
    }

    /**
     * @return resource|false
     */
    private function connect()
    {
        $host = (string) config('adr.clamd_host', '127.0.0.1');
        $port = (int) config('adr.clamd_port', 3310);
        $timeout = max(1, (float) config('adr.clamd_timeout', 60));
        $errorCode = 0;
        $errorMessage = '';

        $socket = @stream_socket_client(
            'tcp://'.$host.':'.$port,
            $errorCode,
            $errorMessage,
            min($timeout, 10),
            STREAM_CLIENT_CONNECT,
        );

        if (is_resource($socket)) {
            stream_set_timeout($socket, (int) $timeout);
        }

        return $socket;
    }

    /**
     * @param resource $socket
     */
    private function writeAll($socket, string $payload): bool
    {
        $offset = 0;
        $length = strlen($payload);

        while ($offset < $length) {
            $written = @fwrite($socket, substr($payload, $offset));

            if ($written === false || $written === 0) {
                return false;
            }

            $offset += $written;
        }

        return true;
    }

    /**
     * ClamD closes a non-session connection after returning its reply.
     *
     * @param resource $socket
     */
    private function readReply($socket): string
    {
        $reply = '';

        while (! feof($socket)) {
            $chunk = @fread($socket, 4096);

            if ($chunk === false) {
                return '';
            }

            if ($chunk === '') {
                $metadata = stream_get_meta_data($socket);

                if (($metadata['timed_out'] ?? false) || feof($socket)) {
                    break;
                }

                return '';
            }

            $reply .= $chunk;
        }

        return $reply;
    }
}
