import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RuleSchema } from "../store/configStore";
import {
  TextField,
  Button,
  Stack,
  MenuItem,
  Divider,
  Chip,
  Box,
} from "@mui/material";
import LimitBuilder from "./LimitBuilder";
import Checkbox from "@mui/material/Checkbox";
import ListItemText from "@mui/material/ListItemText";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";

const limitClasses = ["plan", "product", "conditional", "allowlist"];
const httpMethods = [
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "OPTIONS",
];
const nginxVars = [
  "$remote_addr",
  "$http_x_forwarded_for",
  "$request_uri",
  "$host",
  "$http_user_agent",
];

export default function RuleEditor({ rule = {}, onSave, onCancel }: any) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: rule,
    resolver: zodResolver(RuleSchema as any),
  });

  const watched = watch();

  return (
    <form onSubmit={handleSubmit(onSave)}>
      <Stack spacing={2}>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Name"
              required
              error={!!errors.name}
              helperText={String(errors.name?.message ?? "")}
            />
          )}
        />
        <Controller
          name="short_name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Short name"
              helperText={String(errors.short_name?.message ?? "")}
            />
          )}
        />
        <Controller
          name="limit_class"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Limit Class"
              select
              error={!!errors.limit_class}
              helperText={String(errors.limit_class?.message ?? "")}
            >
              {limitClasses.map((lc) => (
                <MenuItem key={lc} value={lc}>
                  {lc}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        {/* HTTP verbs multi-select 
        <Controller name="verbs" control={control} render={({ field }) => (
          <FormControl>
            <InputLabel id="verbs-label">HTTP Methods</InputLabel>
            <Select
              labelId="verbs-label"
              multiple
              value={field.value || []}
              onChange={(e:any) => field.onChange(e.target.value)}
              renderValue={(selected:any) => (selected || []).join(', ')}
            >
              {httpMethods.map(m => (
                <MenuItem key={m} value={m}>
                  <Checkbox checked={(field.value || []).indexOf(m) > -1} />
                  <ListItemText primary={m} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )} />
*/}
        {/* URI pattern with live regex validation */}
        <Controller
          name="uri"
          control={control}
          render={({ field }) => {
            const val = field.value || "";
            let regexError: string | null = null;
            if (val) {
              try {
                new RegExp(val);
              } catch (e: any) {
                regexError = e.message;
              }
            }
            return (
              <TextField
                {...field}
                label="URI pattern (regex)"
                error={!!errors.uri_pattern || !!regexError}
                helperText={String(
                  // show either uri pattern error or generic regex guidance
                  (errors.uri?.message as any) ||
                    regexError ||
                    "Enter a JS regex to match request URIs"
                )}
              />
            );
          }}
        />

        <Controller
          name="incident_id"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Incident ID"
              helperText={String(errors.incident_id?.message ?? "")}
            />
          )}
        />

        {/* Limit key builder: chips multi-value input + buttons to append nginx vars */}
        <Controller
          name="limit_key"
          control={control}
          render={({ field }) => {
            // normalize to array
            const values: string[] = Array.isArray(field.value)
              ? field.value
              : field.value
              ? [field.value]
              : [];
            const [input, setInput] = React.useState("");

            const add = (val: string) => {
              if (!val || values.indexOf(val) !== -1) return;
              const next = [...values, val];
              field.onChange(next);
              setInput("");
            };

            const remove = (val: string) => {
              const next = values.filter((v) => v !== val);
              field.onChange(next);
            };

            return (
              <Box>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1 }}>
                  {values.map((v) => (
                    <Chip
                      key={v}
                      label={v}
                      onDelete={() => remove(v)}
                      size="small"
                    />
                  ))}
                </Box>
                <TextField
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      add(input.trim());
                    }
                  }}
                  label="Add limit key"
                  helperText={String(errors.limit_key?.message ?? "")}
                />
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  {nginxVars.map((v) => (
                    <Button
                      key={v}
                      size="small"
                      variant="outlined"
                      onClick={() => add(v)}
                    >
                      {v}
                    </Button>
                  ))}
                </Stack>
              </Box>
            );
          }}
        />

        {/* Threshold and interval are now per-limit and handled in LimitBuilder */}

        <Divider />
        <Controller
          name="limits"
          control={control}
          render={({ field }) => (
            <LimitBuilder
              limits={field.value || []}
              onChange={(next: any) => field.onChange(next)}
            />
          )}
        />

        <Stack direction="row" spacing={2}>
          <Button type="submit" variant="contained">
            Save
          </Button>
          <Button variant="outlined" onClick={onCancel}>
            Cancel
          </Button>
        </Stack>
      </Stack>
    </form>
  );
}
