import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RuleSchema } from "../store/configStore";
import { TextField, Button, Stack, MenuItem, Divider } from "@mui/material";
import ConditionBuilder from "./ConditionBuilder";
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
              helperText={errors.name?.message as any}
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
              helperText={errors.limit_class?.message as any}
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
          name="uri_pattern"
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
                helperText={
                  errors.uri_pattern?.message ||
                  regexError ||
                  "Enter a JS regex to match request URIs"
                }
              />
            );
          }}
        />

        {/* Limit key builder: text field + dropdown to append nginx vars */}
        <Controller
          name="limit_key"
          control={control}
          render={({ field }) => (
            <Stack>
              <TextField
                {...field}
                label="Limit key"
                helperText={errors.limit_key?.message as any}
              />
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                {nginxVars.map((v) => (
                  <Button
                    key={v}
                    size="small"
                    variant="outlined"
                    onClick={() => field.onChange((field.value || "") + v)}
                  >
                    {v}
                  </Button>
                ))}
              </Stack>
            </Stack>
          )}
        />

        <Controller
          name="threshold"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Threshold"
              type="number"
              required
              error={!!errors.threshold}
              helperText={errors.threshold?.message as any}
            />
          )}
        />

        <Controller
          name="interval_seconds"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Interval (seconds)"
              type="number"
              required
              error={!!errors.interval_seconds}
              helperText={errors.interval_seconds?.message as any}
            />
          )}
        />

        <Divider />
        <Controller
          name="conditions"
          control={control}
          render={({ field }) => (
            <ConditionBuilder
              conditions={field.value || []}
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
